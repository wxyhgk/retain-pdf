// 这本书的译文版本：读列表（连隐藏的，管理里要能恢复），切换、改名、隐藏。
// 跟 useTranslationCoverage 一样，任务列表读回来再取，之后任务状态一变（翻完一份新译文）就重取。
// 切换用 PUT 记住用户的选择：之后「阅读」照旧问 /reading，后端按书的当前版本拼，阅读入口不用改。
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createStudyVersion,
  fetchTranslationVersions,
  patchTranslationVersion,
  setCurrentTranslationVersion,
  type CreateStudyVersionInput,
  type TranslationVersionsView,
} from "@/platform/api/index.js";
import { API_PREFIX } from "@/platform/config/api-constants.js";

import { studyErrorText, studyVersionOf } from "../domain/study-version-model.js";

/** 学习版生成着的时候隔多久问一次。 */
const STUDY_POLL_MS = 3000;

export type TranslationVersionsApi = {
  list: (documentId: string) => Promise<TranslationVersionsView>;
  select: (documentId: string, versionId: string | null) => Promise<TranslationVersionsView>;
  patch: (documentId: string, versionId: string, payload: { label?: string; hidden?: boolean }) => Promise<TranslationVersionsView>;
  createStudy?: (documentId: string, payload: CreateStudyVersionInput) => Promise<unknown>;
};

export const translationVersionsFromApi: TranslationVersionsApi = {
  list: (documentId) => fetchTranslationVersions(API_PREFIX, documentId, { includeHidden: true }),
  select: (documentId, versionId) => setCurrentTranslationVersion(API_PREFIX, documentId, versionId),
  patch: (documentId, versionId, payload) => patchTranslationVersion(API_PREFIX, documentId, versionId, payload),
  createStudy: (documentId, payload) => createStudyVersion(API_PREFIX, documentId, payload),
};

const messageOr = (fallback: string) => (err: unknown): string => (err as { message?: string } | null)?.message || fallback;

export function useTranslationVersions({
  open,
  documentId,
  jobs,
  ready = true,
  api = translationVersionsFromApi,
}: {
  open: boolean;
  documentId: string;
  jobs: Array<{ job_id?: string; id?: string; status?: string }>;
  ready?: boolean;
  api?: TranslationVersionsApi;
}) {
  const [loaded, setLoaded] = useState<{ documentId: string; view: TranslationVersionsView } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [studyError, setStudyError] = useState("");
  const jobsKey = useMemo(
    () => jobs.map((job) => `${job.job_id || job.id || ""}:${job.status || ""}`).sort().join("|"),
    [jobs],
  );
  const id = `${documentId || ""}`.trim();

  useEffect(() => {
    setError("");
    setStudyError("");
    if (!open || !id) {
      setLoaded(null);
      return undefined;
    }
    if (!ready) return undefined;
    let cancelled = false;
    api.list(id)
      .then((view) => { if (!cancelled) setLoaded({ documentId: id, view }); })
      // 读失败只是不显示版本卡，不打断详情页。
      .catch(() => {});
    return () => { cancelled = true; };
    // api 默认值不变，测试注入的也不变；按书和任务状态重读。
  }, [open, id, ready, jobsKey]);

  const view = loaded?.documentId === id ? loaded.view : null;
  const making = open && studyVersionOf(view)?.status === "running";
  useEffect(() => {
    if (!making) return undefined;
    let cancelled = false;
    const timer = window.setInterval(() => {
      api.list(id).then((next) => { if (!cancelled) setLoaded({ documentId: id, view: next }); }).catch(() => {});
    }, STUDY_POLL_MS);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [making, id, api]);

  const run = useCallback(async (action: () => Promise<unknown>, textOf: (err: unknown) => string, fail = setError) => {
    if (!id) return false;
    setBusy(true);
    setError("");
    setStudyError("");
    try {
      await action();
      // PUT / PATCH 回的列表不带隐藏的版本；管理里要列出来才能恢复，再读一次全的。
      const next = await api.list(id);
      setLoaded({ documentId: id, view: next });
      return true;
    } catch (err) {
      fail(textOf(err));
      return false;
    } finally {
      setBusy(false);
    }
  }, [id, api]);

  return {
    view,
    busy,
    error,
    studyError,
    select: (versionId: string | null) => run(() => api.select(id, versionId), messageOr("切换译文版本失败。")),
    rename: (versionId: string, label: string) => run(() => api.patch(id, versionId, { label }), messageOr("改名失败。")),
    setHidden: (versionId: string, hidden: boolean) => run(() => api.patch(id, versionId, { hidden }), messageOr(hidden ? "隐藏失败。" : "恢复失败。")),
    createStudy: (payload: CreateStudyVersionInput) => run(async () => api.createStudy?.(id, payload), studyErrorText, setStudyError),
    /** 换到学习版去读。 */
    readStudy: (versionId: string) => run(() => api.select(id, versionId), messageOr("换不到学习版，请稍后重试。"), setStudyError),
  };
}
