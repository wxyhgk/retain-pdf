// 在阅读页生成学习版（2026-12-26 用户：「为什么只有一个pdf有学习模式？其他的呢？」）：点一下就做，隔几秒问一次，做完交出去。
// 离开阅读页不影响后端接着做；再打开这本书时还没做完，照样写着「正在生成」。
import { useCallback, useEffect, useRef, useState } from "react";

import type { ReaderStudyMaking, ReaderStudyVersion } from "../contracts/session.js";
import { versionsPort } from "../hooks/use-reader-version-compare.js";

const POLL_MS = 3000;

export type StudyMaking = {
  phase: "idle" | "making" | "failed";
  /** 没做成的原因。 */
  error: string;
  /** 这次做好的那一份（列表是打开书时读的，里面还没有它）。 */
  made: ReaderStudyVersion | null;
  start: () => void;
  /** 没做成的那句不看了。 */
  dismiss: () => void;
};

/** ready：有译文、还没有学习版（不是的话不用问有没有正在做的）。 */
export function useStudyMaking({ documentId, ready, onMade }: { documentId: string; ready: boolean; onMade: (study: ReaderStudyVersion) => void }): StudyMaking {
  const [phase, setPhase] = useState<StudyMaking["phase"]>("idle");
  const [error, setError] = useState("");
  const [making, setMaking] = useState<ReaderStudyMaking | null>(null);
  const [made, setMade] = useState<ReaderStudyVersion | null>(null);
  const done = useRef(onMade);
  done.current = onMade;
  const book = useRef(documentId);
  book.current = documentId;

  useEffect(() => {
    setPhase("idle");
    setError("");
    setMaking(null);
    setMade(null);
  }, [documentId]);

  useEffect(() => {
    if (!ready || !documentId) return undefined;
    let gone = false;
    versionsPort()?.study?.pending(documentId).then((found) => {
      if (gone || !found) return;
      setMaking((current) => current ?? found);
      setPhase("making");
    }).catch(() => {});
    return () => { gone = true; };
  }, [documentId, ready]);

  useEffect(() => {
    if (!making) return undefined;
    let gone = false;
    let timer: ReturnType<typeof setTimeout>;
    const ask = async () => {
      // 断一下网不算没做成，接着问。
      const state = await (versionsPort()?.study?.state(making.jobIds) ?? Promise.resolve("failed" as const)).catch(() => "running" as const);
      if (gone) return;
      if (state === "running") {
        timer = setTimeout(ask, POLL_MS);
        return;
      }
      setMaking(null);
      if (state === "failed") {
        setPhase("failed");
        setError("学习版没生成成");
        return;
      }
      setPhase("idle");
      setMade(making);
      done.current(making);
    };
    void ask();
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, [making]);

  const start = useCallback(() => {
    const port = versionsPort()?.study;
    if (!port || !documentId) return;
    setPhase("making");
    setError("");
    port.start(documentId).then((next) => { if (book.current === documentId) setMaking(next); }, (reason: unknown) => {
      if (book.current !== documentId) return;
      setPhase("failed");
      setError((reason as Error)?.message || "学习版没生成成");
    });
  }, [documentId]);

  const dismiss = useCallback(() => {
    setPhase((current) => (current === "failed" ? "idle" : current));
    setError("");
  }, []);

  return { phase, error, made, start, dismiss };
}
