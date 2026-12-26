// Reader 的轻量本地恢复状态。这里只保存视图偏好，不保存文档内容或凭据。

import type { PageScrollProgress } from "../types/reader-scroll.js";
import { normalizeBookPaper, type ReaderBookPaper } from "./reader-book-paper.js";
import { normalizeReaderSpread, type ReaderSpread } from "./reader-spread.js";

export type StoredReaderPaneContent = "source" | "translated" | "markdown" | "ai";

export type StoredReaderSplitLayout = {
  left: StoredReaderPaneContent;
  right: StoredReaderPaneContent;
};

export type StoredReaderMode = "source" | "compare" | "translated";

import {
  type ReaderAssistantPanel,
  isReaderAssistantPanel,
} from "../types/reader-assistant-panels.js";

export type ReaderViewState = {
  schema: "retainpdf_reader_view_v1";
  anchor?: PageScrollProgress;
  /** 用户自己调过的缩放：只看一栏、两页并排（对照、双页）各记各的；没有就是没调过，用默认的大小。 */
  pageZoom?: number;
  pairZoom?: number;
  mode?: StoredReaderMode;
  /** 双页阅读（只在原文 / 译文里起作用）；没有当关。 */
  spread?: ReaderSpread;
  /** 「书本」开着（只在原文 / 译文里起作用）。 */
  book?: boolean;
  /** 「书本」用哪种纸；没有是米白。 */
  bookPaper?: ReaderBookPaper;
  /** 「书本」一次看一页时放多大（1 是整页刚好放下）；没有是 1。 */
  bookZoom?: number;
  splitLayout?: StoredReaderSplitLayout | null;
  assistantPanel?: ReaderAssistantPanel | null;
  updatedAt: number;
};

type ReaderViewStatePatch = Partial<Pick<ReaderViewState, "anchor" | "pageZoom" | "pairZoom" | "mode" | "spread" | "book" | "bookPaper" | "bookZoom" | "splitLayout" | "assistantPanel">>;

type StorageLike = Pick<Storage, "getItem" | "setItem">;

const STORAGE_PREFIX = "retainpdf:reader:view:v1:";
const VALID_PANE_CONTENT = new Set<StoredReaderPaneContent>([
  "source",
  "translated",
  "markdown",
  "ai",
]);
const VALID_READER_MODE = new Set<StoredReaderMode>([
  "source",
  "compare",
  "translated",
]);

function defaultStorage(): StorageLike | null {
  try {
    return typeof globalThis.localStorage === "undefined" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}

function normalizeScopePart(value: unknown): string {
  return `${value || ""}`.trim();
}

export function readerViewStateScope({
  documentId,
  jobId,
}: {
  documentId?: unknown;
  jobId?: unknown;
}): string {
  const document = normalizeScopePart(documentId);
  if (document) return `document:${document}`;
  const job = normalizeScopePart(jobId);
  return job ? `job:${job}` : "";
}

export function readerViewStateStorageKey(scope: string): string {
  const normalized = normalizeScopePart(scope);
  return normalized ? `${STORAGE_PREFIX}${normalized}` : "";
}

function normalizeAnchor(value: unknown): PageScrollProgress | undefined {
  if (!value || typeof value !== "object") return undefined;
  const page = Math.floor(Number((value as PageScrollProgress).page));
  const fraction = Number((value as PageScrollProgress).fraction);
  if (!Number.isFinite(page) || page < 1 || !Number.isFinite(fraction)) return undefined;
  return {
    page,
    fraction: Math.max(0, Math.min(1, fraction)),
  };
}

function normalizeSplitLayout(value: unknown): StoredReaderSplitLayout | null | undefined {
  if (value === null) return null;
  if (!value || typeof value !== "object") return undefined;
  const left = `${(value as StoredReaderSplitLayout).left || ""}` as StoredReaderPaneContent;
  const right = `${(value as StoredReaderSplitLayout).right || ""}` as StoredReaderPaneContent;
  if (!VALID_PANE_CONTENT.has(left) || !VALID_PANE_CONTENT.has(right) || left === right) {
    return undefined;
  }
  return { left, right };
}

function normalizeAssistantPanel(
  value: unknown,
): ReaderAssistantPanel | null | undefined {
  if (value === null) return null;
  // 认哪些 id 由 READER_ASSISTANT_PANEL_IDS 决定。原来在这儿抄了一份清单，
  // 加面板忘了补的表现是「存了但不恢复」—— 不报错，也没有测试会红。
  return isReaderAssistantPanel(value) ? value : undefined;
}

function normalizeReaderMode(value: unknown): StoredReaderMode | undefined {
  return VALID_READER_MODE.has(value as StoredReaderMode)
    ? (value as StoredReaderMode)
    : undefined;
}

const normalizeZoom = (value: unknown): number | undefined => {
  const zoom = value === undefined || value === null ? Number.NaN : Number(value);
  return Number.isFinite(zoom) ? Math.max(0.25, Math.min(1, zoom)) : undefined;
};

/** 2026-12-26 以前两种排法共用一个 zoom；正好 50% 的是点了「恢复默认」，不算自己调的。 */
function oldZoom(raw: Partial<ReaderViewState> & { zoom?: unknown }): number | undefined {
  const zoom = normalizeZoom(raw.zoom);
  return zoom === 0.5 ? undefined : zoom;
}

export function normalizeReaderViewState(value: unknown): ReaderViewState | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<ReaderViewState>;
  if (raw.schema !== "retainpdf_reader_view_v1") return null;
  const anchor = normalizeAnchor(raw.anchor);
  const pageZoom = normalizeZoom(raw.pageZoom) ?? oldZoom(raw);
  const pairZoom = normalizeZoom(raw.pairZoom) ?? oldZoom(raw);
  const mode = normalizeReaderMode(raw.mode);
  const spread = normalizeReaderSpread(raw.spread);
  const bookPaper = normalizeBookPaper(raw.bookPaper);
  const bookZoom = Number(raw.bookZoom);
  const splitLayout = normalizeSplitLayout(raw.splitLayout);
  const assistantPanel = normalizeAssistantPanel(raw.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...(anchor ? { anchor } : {}),
    ...(pageZoom !== undefined ? { pageZoom } : {}),
    ...(pairZoom !== undefined ? { pairZoom } : {}),
    ...(mode !== undefined ? { mode } : {}),
    ...(spread !== undefined ? { spread } : {}),
    ...(raw.book === true ? { book: true } : {}),
    ...(bookPaper ? { bookPaper } : {}),
    ...(bookZoom > 1 ? { bookZoom: Math.min(4, bookZoom) } : {}),
    ...(splitLayout !== undefined ? { splitLayout } : {}),
    ...(assistantPanel !== undefined ? { assistantPanel } : {}),
    updatedAt: Number.isFinite(Number(raw.updatedAt)) ? Number(raw.updatedAt) : 0,
  };
}

export function loadReaderViewState(
  scope: string,
  storage: StorageLike | null = defaultStorage(),
): ReaderViewState | null {
  const key = readerViewStateStorageKey(scope);
  if (!key || !storage) return null;
  try {
    const raw = storage.getItem(key);
    return raw ? normalizeReaderViewState(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveReaderViewState(
  scope: string,
  patch: ReaderViewStatePatch,
  storage: StorageLike | null = defaultStorage(),
): ReaderViewState | null {
  const key = readerViewStateStorageKey(scope);
  if (!key || !storage) return null;
  const previous = loadReaderViewState(scope, storage);
  const next = normalizeReaderViewState({
    schema: "retainpdf_reader_view_v1",
    ...(previous || {}),
    ...patch,
    updatedAt: Date.now(),
  });
  if (!next) return null;
  try {
    storage.setItem(key, JSON.stringify(next));
    return next;
  } catch {
    return null;
  }
}
