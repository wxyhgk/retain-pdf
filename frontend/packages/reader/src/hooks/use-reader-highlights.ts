// 这本书的高亮（2026-12-03，存数据库）：打开时列一次；划、删先改界面再等后端，没成就退回去、留一句原因。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ReaderHighlight, ReaderHighlightInput, ReaderHighlightsPort } from "../contracts/highlights.js";

/** 存在后端的一份东西读到哪一步了；message 是没读出来的原因。 */
export type ReaderLoadState = { status: "loading" | "ready" | "failed"; message: string };

export type ReaderHighlights = {
  highlights: readonly ReaderHighlight[];
  /** 划一条，返回存好的；没成是 null（原因在 error 里）。 */
  add: (input: ReaderHighlightInput) => Promise<ReaderHighlight | null>;
  /** 标成重点、取消重点；没成是 false。 */
  setImportant: (highlightId: string, important: boolean) => Promise<boolean>;
  /** 删一条；没删成是 false。 */
  remove: (highlightId: string) => Promise<boolean>;
  /** 打开时那一次列没列出来（笔记面板写「读不出来 · 重试」用）。 */
  load: ReaderLoadState;
  reload: () => void;
  /** 上一次没成的原因（几秒后自己清掉）。 */
  error: string;
};

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error)) || "高亮没存成，请稍后重试";

export function useReaderHighlights(port: ReaderHighlightsPort | null, documentId: string): ReaderHighlights {
  const [highlights, setHighlights] = useState<readonly ReaderHighlight[]>([]);
  const [error, setError] = useState("");
  const [load, setLoad] = useState<ReaderLoadState>({ status: "loading", message: "" });
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  const pendingSeq = useRef(0);

  useEffect(() => {
    setHighlights([]);
    setLoad({ status: port && documentId ? "loading" : "ready", message: "" });
    if (!port || !documentId) return undefined;
    let cancelled = false;
    port.list(documentId).then(
      (list) => {
        if (cancelled) return;
        setHighlights(list);
        setLoad({ status: "ready", message: "" });
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (failure) => {
        if (cancelled) return;
        const missing = (failure as { status?: number })?.status === 404;
        setLoad(missing ? { status: "ready", message: "" } : { status: "failed", message: messageOf(failure) });
        if (!missing) setError(`高亮没读出来：${messageOf(failure)}`);
      },
    );
    return () => { cancelled = true; };
  }, [port, documentId, attempt]);

  useEffect(() => {
    if (!error) return undefined;
    const timer = setTimeout(() => setError(""), 4000);
    return () => clearTimeout(timer);
  }, [error]);

  const add = useCallback(async (input: ReaderHighlightInput) => {
    if (!port || !documentId) return null;
    pendingSeq.current += 1;
    const pending: ReaderHighlight = { ...input, important: input.important ?? false, id: `pending-${pendingSeq.current}`, createdAt: "" };
    setHighlights((current) => [...current, pending]);
    try {
      const saved = await port.create(documentId, input);
      setHighlights((current) => current.map((highlight) => (highlight.id === pending.id ? saved : highlight)));
      return saved;
    } catch (failure) {
      setHighlights((current) => current.filter((highlight) => highlight.id !== pending.id));
      setError(messageOf(failure));
      return null;
    }
  }, [port, documentId]);

  const setImportant = useCallback(async (highlightId: string, important: boolean) => {
    if (!port || !documentId || highlightId.startsWith("pending-")) return false;
    const put = (value: boolean) => setHighlights((current) => current.map((highlight) => (highlight.id === highlightId ? { ...highlight, important: value } : highlight)));
    put(important);
    try {
      await port.update(documentId, highlightId, { important });
      return true;
    } catch (failure) {
      put(!important);
      setError(messageOf(failure));
      return false;
    }
  }, [port, documentId]);

  const remove = useCallback(async (highlightId: string) => {
    if (!port || !documentId || highlightId.startsWith("pending-")) return false;
    let removed: ReaderHighlight | undefined;
    setHighlights((current) => {
      removed = current.find((highlight) => highlight.id === highlightId);
      return current.filter((highlight) => highlight.id !== highlightId);
    });
    try {
      await port.remove(documentId, highlightId);
      return true;
    } catch (failure) {
      // 后端说这条已经没了（别处删的）：本来就是要删它，不放回去、不报错。
      if ((failure as { missing?: string })?.missing === "highlight") return true;
      if (removed) setHighlights((current) => [...current, removed!]);
      setError(messageOf(failure));
      return false;
    }
  }, [port, documentId]);

  return useMemo(() => ({ highlights, add, setImportant, remove, error, load, reload }), [highlights, add, setImportant, remove, error, load, reload]);
}
