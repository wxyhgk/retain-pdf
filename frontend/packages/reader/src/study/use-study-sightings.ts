// 这一页真的停下来看过，才算见过上面的词：同一页连着看够 STUDY_DWELL_MS（窗口在前面、看的不是原文）就记下，
// 一处一天只记一次。攒一会儿再送，切走窗口时马上送。
import { useCallback, useEffect, useRef } from "react";

import type { ReaderStudySighting } from "../contracts/study.js";
import { readerSessionDataPort } from "../external.js";
import { queueStudyWords, sendStudyWords } from "./study-outbox.js";
import type { StudyIndex } from "./study-words.js";

export const STUDY_DWELL_MS = 6000;
const TICK_MS = 1000;
const SEND_AFTER_MS = 5000;

export function studyPort() {
  try {
    return readerSessionDataPort().studyWords ?? null;
  } catch {
    return null;
  }
}

/** 用户这边的日期（2026-12-25）。 */
export function localDay(now = new Date()): string {
  const pad = (value: number) => `${value}`.padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function sightingsOn(index: StudyIndex, page: number, day: string): ReaderStudySighting[] {
  const once = new Map<string, ReaderStudySighting>();
  for (const { word, region } of index.get(page) ?? []) {
    once.set(`${region.itemId}|${word.lemma}`, { lemma: word.lemma, zh: word.zh, kind: word.kind, page, block_id: region.itemId, seen_on: day });
  }
  return [...once.values()];
}

/** 返回「过一会儿送」：点了词也用它。 */
export function useStudySightings({ documentId, index, reading, currentPage }: {
  documentId: string;
  index: StudyIndex;
  /** 屏上有译文。 */
  reading: boolean;
  currentPage: () => number;
}): () => void {
  const timer = useRef<number | null>(null);
  const send = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    const port = studyPort();
    if (port) void sendStudyWords(port);
  }, []);
  const sendSoon = useCallback(() => {
    timer.current ??= window.setTimeout(send, SEND_AFTER_MS);
  }, [send]);

  // 上次没送到的，打开时接着送。
  useEffect(() => {
    sendSoon();
    const onHide = () => { if (document.visibilityState === "hidden") send(); };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      send();
    };
  }, [send, sendSoon]);

  useEffect(() => {
    if (!documentId || !index.size || !reading || !studyPort()) return undefined;
    const done = new Set<string>();
    let page = 0;
    let stayed = 0;
    const tick = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const now = currentPage();
      stayed = now === page ? stayed + TICK_MS : 0;
      page = now;
      const day = localDay();
      const key = `${page}|${day}`;
      if (stayed < STUDY_DWELL_MS || done.has(key)) return;
      done.add(key);
      const seen = sightingsOn(index, page, day);
      if (!seen.length) return;
      queueStudyWords(documentId, { seen });
      sendSoon();
    }, TICK_MS);
    return () => window.clearInterval(tick);
  }, [documentId, index, reading, currentPage, sendSoon]);
  return sendSoon;
}
