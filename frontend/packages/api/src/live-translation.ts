import { apiFetch } from "./internal/runtime.js";
import {
  API_PREFIX,
  buildApiHeaders,
  buildApiUrl,
  unwrapEnvelope,
} from "./internal/runtime.js";
import { readSse, type SseFrame } from "./internal/sse.js";
import * as generated from "./generated/reader-data.js";
import type { RequestOptions } from "./request.js";

import type {
  LiveTranslationCommitEvent,
  LiveTranslationItem,
  LiveTranslationLayout,
  LiveTranslationLayoutBlock,
  LiveTranslationLayoutPage,
  LiveTranslationPageSnapshot,
  LiveTranslationTypography,
} from "@retainpdf/contracts/reader-data";

export type {
  LiveTranslationCommitEvent,
  LiveTranslationItem,
  LiveTranslationLayout,
  LiveTranslationLayoutBlock,
  LiveTranslationLayoutPage,
  LiveTranslationPageSnapshot,
  LiveTranslationTypography,
} from "@retainpdf/contracts/reader-data";

export type LiveTranslationRequestOptions = {
  apiPrefix?: string;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
};

export class LiveTranslationApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "") {
    super(message);
    this.name = "LiveTranslationApiError";
    this.status = status;
    this.code = code;
  }
}

function jobPath(jobId: string, suffix: string): string {
  const normalized = `${jobId || ""}`.trim();
  if (!normalized) throw new LiveTranslationApiError("job_id required", 400);
  return `jobs/${encodeURIComponent(normalized)}/${suffix}`;
}

async function responseError(response: Response): Promise<LiveTranslationApiError> {
  const text = await response.text().catch(() => "");
  let payload: any = null;
  try {
    payload = JSON.parse(text);
  } catch {
    // A proxy may return plain text. Keep it short and never infer behavior from it.
  }
  const code = `${payload?.error?.code || payload?.code || ""}`.trim();
  const message = `${payload?.message || payload?.error?.message || text || "Live translation request failed"}`
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 240);
  return new LiveTranslationApiError(message, response.status, code);
}

function requiredJobId(jobId: string): string {
  const normalized = `${jobId || ""}`.trim();
  if (!normalized) throw new LiveTranslationApiError("job_id required", 400);
  return normalized;
}

// 版面和单页快照走生成的函数（契约 reader-data.v1）；进度流是 SSE，下面手写。
function requestOptions(options: LiveTranslationRequestOptions): RequestOptions {
  return {
    signal: options.signal,
    fetchImpl: options.fetchImpl,
    onError: (status, payload) => {
      const code = `${payload?.error?.code || payload?.code || ""}`.trim();
      const message = `${payload?.message || payload?.error?.message || "Live translation request failed"}`
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 240);
      return new LiveTranslationApiError(message, status, code);
    },
  };
}

export function fetchLiveTranslationLayout(
  jobId: string,
  options: LiveTranslationRequestOptions = {},
): Promise<LiveTranslationLayout> {
  return generated.getLiveLayout(options.apiPrefix || API_PREFIX, { job_id: requiredJobId(jobId) }, requestOptions(options));
}

export function fetchLiveTranslationPage(
  jobId: string,
  pageIdx: number,
  options: LiveTranslationRequestOptions = {},
): Promise<LiveTranslationPageSnapshot> {
  if (!Number.isInteger(pageIdx) || pageIdx < 0) {
    throw new LiveTranslationApiError("page_idx must be a non-negative integer", 400);
  }
  return generated.getLivePage(
    options.apiPrefix || API_PREFIX,
    { job_id: requiredJobId(jobId), page: `${pageIdx}` },
    requestOptions(options),
  );
}

function normalizeCommitEvent(frame: SseFrame): LiveTranslationCommitEvent | null {
  if (frame.event !== "translation_units_committed") return null;
  let value: any;
  try {
    value = JSON.parse(frame.data);
  } catch {
    throw new LiveTranslationApiError("Invalid live translation event JSON", 0, "LIVE_TRANSLATION_EVENT_INVALID");
  }
  const seq = Number(value?.seq ?? frame.id);
  const attempt = Number(value?.attempt);
  const generation = Number(value?.generation);
  const pageIdx = Number(value?.page_idx);
  const pageHash = `${value?.page_hash || ""}`.trim();
  if (
    value?.event !== "translation_units_committed"
    || !Number.isInteger(seq)
    || seq < 0
    || !Number.isInteger(attempt)
    || attempt < 0
    || !Number.isInteger(generation)
    || generation < 0
    || !Number.isInteger(pageIdx)
    || pageIdx < 0
    || !pageHash
    || !Array.isArray(value?.changed_item_ids)
  ) {
    throw new LiveTranslationApiError("Invalid live translation event", 0, "LIVE_TRANSLATION_EVENT_INVALID");
  }
  return {
    event: "translation_units_committed",
    seq,
    attempt,
    generation,
    page_idx: pageIdx,
    page_hash: pageHash,
    changed_item_ids: value.changed_item_ids.map((item: unknown) => `${item || ""}`.trim()).filter(Boolean),
  };
}

export type StreamLiveTranslationOptions = LiveTranslationRequestOptions & {
  afterSeq?: number;
  onEvent: (event: LiveTranslationCommitEvent) => void | Promise<void>;
};

/** Authenticated fetch-based SSE reader. Resolves only when the stream closes. */
export async function streamLiveTranslationEvents(
  jobId: string,
  options: StreamLiveTranslationOptions,
): Promise<void> {
  const fetchImpl = options.fetchImpl || apiFetch;
  const afterSeq = Math.max(0, Math.floor(Number(options.afterSeq) || 0));
  const path = `${jobPath(jobId, "progress/stream")}?after_seq=${afterSeq}`;
  const response = await fetchImpl(buildApiUrl(options.apiPrefix || API_PREFIX, path), {
    headers: buildApiHeaders({ Accept: "text/event-stream" }),
    signal: options.signal,
  });
  if (!response.ok) throw await responseError(response);
  if (!response.body) {
    throw new LiveTranslationApiError("Live translation event stream has no body", response.status);
  }

  await readSse(response.body, async (frame) => {
    const event = normalizeCommitEvent(frame);
    if (event) await options.onEvent(event);
  });
}
