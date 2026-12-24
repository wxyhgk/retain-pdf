// 这本书的高亮（2026-12-03，存数据库）：打开时列一次；划、删先改界面再等后端，没成就退回去、留一句原因。
import { useCallback, useEffect, useRef, useState } from "react";

import type { ReaderHighlight, ReaderHighlightInput, ReaderHighlightsPort } from "../contracts/highlights.js";

export type ReaderHighlights = {
  highlights: readonly ReaderHighlight[];
  add: (input: ReaderHighlightInput) => Promise<void>;
  remove: (highlightId: string) => Promise<void>;
  /** 上一次没成的原因（几秒后自己清掉）。 */
  error: string;
};

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error)) || "高亮没存成，请稍后重试";

export function useReaderHighlights(port: ReaderHighlightsPort | null, documentId: string): ReaderHighlights {
  const [highlights, setHighlights] = useState<readonly ReaderHighlight[]>([]);
  const [error, setError] = useState("");
  const pendingSeq = useRef(0);

  useEffect(() => {
    setHighlights([]);
    if (!port || !documentId) return undefined;
    let cancelled = false;
    port.list(documentId).then(
      (list) => { if (!cancelled) setHighlights(list); },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (failure) => { if (!cancelled && (failure as { status?: number })?.status !== 404) setError(`高亮没读出来：${messageOf(failure)}`); },
    );
    return () => { cancelled = true; };
  }, [port, documentId]);

  useEffect(() => {
    if (!error) return undefined;
    const timer = setTimeout(() => setError(""), 4000);
    return () => clearTimeout(timer);
  }, [error]);

  const add = useCallback(async (input: ReaderHighlightInput) => {
    if (!port || !documentId) return;
    pendingSeq.current += 1;
    const pending: ReaderHighlight = { ...input, id: `pending-${pendingSeq.current}`, createdAt: "" };
    setHighlights((current) => [...current, pending]);
    try {
      const saved = await port.create(documentId, input);
      setHighlights((current) => current.map((highlight) => (highlight.id === pending.id ? saved : highlight)));
    } catch (failure) {
      setHighlights((current) => current.filter((highlight) => highlight.id !== pending.id));
      setError(messageOf(failure));
    }
  }, [port, documentId]);

  const remove = useCallback(async (highlightId: string) => {
    if (!port || !documentId || highlightId.startsWith("pending-")) return;
    let removed: ReaderHighlight | undefined;
    setHighlights((current) => {
      removed = current.find((highlight) => highlight.id === highlightId);
      return current.filter((highlight) => highlight.id !== highlightId);
    });
    try {
      await port.remove(documentId, highlightId);
    } catch (failure) {
      // 后端说这条已经没了（别处删的）：本来就是要删它，不放回去、不报错。
      if ((failure as { missing?: string })?.missing === "highlight") return;
      if (removed) setHighlights((current) => [...current, removed!]);
      setError(messageOf(failure));
    }
  }, [port, documentId]);

  return { highlights, add, remove, error };
}
