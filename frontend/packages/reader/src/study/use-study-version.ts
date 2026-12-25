// 阅读页里在译文和学习版之间换（2026-12-25）：学习版是这本书的另一个译文版本，生成过才有。
// 换过去 = 设成这本书阅读用的版本，再把地址里的任务换成那一份，阅读页按地址重新载入（和「用这一份」一样，hooks/use-reader-version-compare）。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { rememberBeforeStudy, versionBeforeStudy } from "../contracts/study.js";
import { readerUrlWithJob, versionsPort, type ReaderTranslationVersions } from "../hooks/use-reader-version-compare.js";

export type StudyToggle = {
  /** 正在读学习版。 */
  on: boolean;
  busy: boolean;
  /** 换没换成的原因；没有是空串。 */
  error: string;
  /** 换过去 / 换回来；已经是了就什么都不做。 */
  choose: (on: boolean) => void;
};

export function isReadingStudy({ study, readingVersionId }: Pick<ReaderTranslationVersions, "study" | "readingVersionId">, jobId: string): boolean {
  return Boolean(study) && (study!.jobIds.includes(jobId) || readingVersionId === study!.versionId);
}

/** 没有学习版是 null。 */
export function useStudyVersion({ documentId, jobId, versions, page }: { documentId: string; jobId: string; versions: ReaderTranslationVersions; /** 现在读到的页：换过去还停在这里。 */ page: number }): StudyToggle | null {
  const pageRef = useRef(page);
  pageRef.current = page;
  const { study, currentVersionId } = versions;
  const on = isReadingStudy(versions, jobId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ticket = useRef(0);
  useEffect(() => {
    ticket.current += 1;
    setBusy(false);
    setError("");
  }, [documentId, jobId]);
  const choose = useCallback((next: boolean) => {
    const port = versionsPort();
    if (!port || !study || next === on || busy) return;
    const mine = ++ticket.current;
    setBusy(true);
    setError("");
    const move = async () => {
      // 设的不是学习版（点名打开了学习版的任务）：换回来就读设的那一份。
      const chosen = currentVersionId !== study.versionId;
      const target = next ? study.versionId : chosen ? currentVersionId : versionBeforeStudy(documentId);
      // 先问到能读的任务再改设置：那一份读不了时，书还是原来的样子。
      const job = await port.resolveJob(documentId, target);
      if (!job) throw new Error(next ? "学习版还没生成好。" : "没有能读的译文。");
      await port.select(documentId, target);
      if (next && chosen) rememberBeforeStudy(documentId, currentVersionId);
      return job;
    };
    move().then((job) => {
      if (mine !== ticket.current) return;
      setBusy(false);
      const href = globalThis.location?.href;
      if (href) globalThis.history?.replaceState(globalThis.history.state, "", readerUrlWithJob(href, job, pageRef.current));
    }).catch((reason: unknown) => {
      if (mine !== ticket.current) return;
      setBusy(false);
      setError((reason as Error)?.message || "换不过去，请稍后再试。");
    });
  }, [documentId, study, currentVersionId, on, busy]);
  return useMemo(() => (study ? { on, busy, error, choose } : null), [study, on, busy, error, choose]);
}
