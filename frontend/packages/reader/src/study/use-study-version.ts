// 阅读页里在译文和学习版之间换（2026-12-25）：学习版是这本书的另一个译文版本。有译文的书都有这一颗（2026-12-26），没生成过的点一下就做，做完换过去。
// 换过去 = 设成这本书阅读用的版本，再把地址里的任务换成那一份，阅读页按地址重新载入（和「用这一份」一样，hooks/use-reader-version-compare）。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ReaderStudyVersion } from "../contracts/session.js";
import { rememberBeforeStudy, versionBeforeStudy } from "../contracts/study.js";
import { readerUrlWithJob, versionsPort, type ReaderTranslationVersions } from "../hooks/use-reader-version-compare.js";
import { useStudyMaking } from "./use-study-making.js";

export type StudyToggle = {
  /** 正在读学习版。 */
  on: boolean;
  /** 正在换过去。 */
  busy: boolean;
  /** 换没换成的原因；没有是空串。 */
  error: string;
  /** 做没做：none 还没有，making 正在做，failed 没做成，fresh 做好了、没有替用户换过去，ready 有。 */
  state: "none" | "making" | "failed" | "fresh" | "ready";
  /** 换过去 / 换回来；已经是了就什么都不做。没有的先做，做完换过去。 */
  choose: (on: boolean) => void;
};

export function isReadingStudy({ study, readingVersionId }: Pick<ReaderTranslationVersions, "study" | "readingVersionId">, jobId: string): boolean {
  return Boolean(study) && (study!.jobIds.includes(jobId) || readingVersionId === study!.versionId);
}

/** 正在写字（批注、提问、改译文）：这时换一份会把写着的弄没。 */
function isWriting(): boolean {
  const at = globalThis.document?.activeElement;
  return Boolean(at?.closest("input, textarea, [contenteditable='true']"));
}

/** 没有译文、不知道是哪本书时是 null。 */
export function useStudyVersion({ documentId, jobId, versions, page, mode, translated }: {
  documentId: string;
  jobId: string;
  versions: ReaderTranslationVersions;
  /** 现在读到的页：换过去还停在这里。 */
  page: number;
  /** 现在看的是原文、对照还是译文：做的时候改看别的了，做完就不替他换。 */
  mode: string;
  /** 这本书有译文。 */
  translated: boolean;
}): StudyToggle | null {
  const pageRef = useRef(page);
  pageRef.current = page;
  const { currentVersionId, loaded } = versions;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fresh, setFresh] = useState(false);
  const ticket = useRef(0);
  /** 在等它做完、做完要换过去。 */
  const waiting = useRef(false);
  useEffect(() => {
    ticket.current += 1;
    waiting.current = false;
    setBusy(false);
    setError("");
    setFresh(false);
  }, [documentId, jobId]);
  useEffect(() => {
    if (mode !== "translated") waiting.current = false;
  }, [mode]);

  const canMake = translated && loaded && Boolean(documentId) && Boolean(versionsPort()?.study);
  const making = useStudyMaking({
    documentId,
    ready: canMake && !versions.study,
    onMade: (made) => {
      if (waiting.current && !isWriting()) move(true, made);
      else setFresh(true);
      waiting.current = false;
    },
  });
  const study = versions.study ?? making.made;
  const on = isReadingStudy({ study, readingVersionId: versions.readingVersionId }, jobId);

  const move = (next: boolean, target: ReaderStudyVersion) => {
    const port = versionsPort();
    if (!port) return;
    const mine = ++ticket.current;
    setBusy(true);
    setError("");
    setFresh(false);
    const go = async () => {
      // 设的不是学习版（点名打开了学习版的任务）：换回来就读设的那一份。
      const chosen = currentVersionId !== target.versionId;
      const version = next ? target.versionId : chosen ? currentVersionId : versionBeforeStudy(documentId);
      // 先问到能读的任务再改设置：那一份读不了时，书还是原来的样子。
      const job = await port.resolveJob(documentId, version);
      if (!job) throw new Error(next ? "学习版还没生成好。" : "没有能读的译文。");
      await port.select(documentId, version);
      if (next && chosen) rememberBeforeStudy(documentId, currentVersionId);
      return job;
    };
    go().then((job) => {
      if (mine !== ticket.current) return;
      setBusy(false);
      const href = globalThis.location?.href;
      if (href) globalThis.history?.replaceState(globalThis.history.state, "", readerUrlWithJob(href, job, pageRef.current));
    }).catch((reason: unknown) => {
      if (mine !== ticket.current) return;
      setBusy(false);
      setError((reason as Error)?.message || "换不过去，请稍后再试。");
    });
  };

  const { phase, start, dismiss } = making;
  const choose = useCallback((next: boolean) => {
    // 点「译文」：做好了、没做成的那句收起来。
    if (!next) {
      setFresh(false);
      dismiss();
    }
    if (!study) {
      waiting.current = next;
      if (next && phase !== "making") start();
      return;
    }
    if (next !== on && !busy) move(next, study);
  }, [documentId, study, currentVersionId, on, busy, phase, start, dismiss]); // eslint-disable-line react-hooks/exhaustive-deps
  const state = study ? (fresh && !on ? "fresh" : "ready") : phase === "idle" ? "none" : phase;
  const shown = Boolean(study) || canMake;
  const problem = error || making.error;
  return useMemo(() => (shown ? { on, busy, error: problem, state, choose } : null), [shown, on, busy, problem, state, choose]);
}
