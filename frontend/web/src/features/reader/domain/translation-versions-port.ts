/** 阅读页「对比版本」用的后端能力（包里的 ReaderTranslationVersionsPort）：列这本书的译文版本、按版本取阅读用的任务、设成阅读用的那一份。 */
import type { ReaderStudyMaking, ReaderTranslationVersionsPort, ReaderVersionOption } from "@retainpdf/reader/contracts";
import {
  createStudyVersion,
  fetchDocumentReading,
  fetchJobsByIds,
  fetchTranslationVersions,
  setCurrentTranslationVersion,
  type TranslationVersionView,
} from "@/platform/api/index.js";
import { API_PREFIX } from "@/platform/config/api-constants.js";
import { isTerminalJobStatus } from "@/platform/contracts/job-status.js";

/** 一份版本的名字：用户改过的名字优先，否则后端起的（「精翻 · deepseek-v4-flash」）。 */
function versionName(version: TranslationVersionView): string {
  return `${version.label || ""}`.trim() || `${version.name || ""}`.trim() || version.version_id;
}

export function readerVersionOption(version: TranslationVersionView): ReaderVersionOption {
  return {
    versionId: version.version_id,
    name: versionName(version),
    createdAt: `${version.created_at || ""}`,
    status: `${version.status || ""}`,
    jobIds: Array.isArray(version.job_ids) ? version.job_ids.map((id) => `${id}`) : [],
  };
}

/** 这几个任务现在什么状态；查不到的算没做成。 */
async function jobStatuses(jobIds: readonly string[]): Promise<Map<string, string>> {
  const { items } = await fetchJobsByIds(API_PREFIX, [...jobIds]);
  const found = new Map<string, string>(items.map((item: { job_id?: string; status?: string }) => [`${item.job_id}`, `${item.status || ""}`]));
  return new Map(jobIds.map((id) => [id, found.get(id) ?? "failed"]));
}

/** 正在做的学习版；没有是 null。版本里连着以前做过的几次，只等还没完的。 */
async function pendingStudy(documentId: string): Promise<ReaderStudyMaking | null> {
  const { versions } = await fetchTranslationVersions(API_PREFIX, documentId);
  const running = versions.find((version: TranslationVersionView) => version.origin === "study" && version.status === "running");
  if (!running) return null;
  const jobIds = [...await jobStatuses(running.job_ids)].flatMap(([id, status]) => (isTerminalJobStatus(status) ? [] : [id]));
  return jobIds.length ? { versionId: running.version_id, jobIds } : null;
}

export const translationVersionsPort: ReaderTranslationVersionsPort = {
  // 隐藏的不列；还在跑、失败、取消的也不列（没有能对比的译文）。学习版只是换进了一部分英文词，不拿来对比，单独给（阅读页的「学习版」页签）。
  list: async (documentId) => {
    const view = await fetchTranslationVersions(API_PREFIX, documentId);
    const ready: TranslationVersionView[] = view.versions.filter((version: TranslationVersionView) => !version.hidden && version.status === "succeeded");
    const study = ready.filter((version) => version.origin === "study").at(-1);
    return {
      currentVersionId: view.current_version_id ?? null,
      versions: ready.filter((version) => version.origin !== "study").map(readerVersionOption),
      study: study ? { versionId: study.version_id, jobIds: study.job_ids.map((id) => `${id}`) } : null,
    };
  },
  resolveJob: async (documentId, versionId) => {
    const view = await fetchDocumentReading(API_PREFIX, documentId, { version: versionId ?? "auto" });
    return `${view?.job_id || ""}`.trim();
  },
  select: async (documentId, versionId) => {
    await setCurrentTranslationVersion(API_PREFIX, documentId, versionId);
  },
  study: {
    start: async (documentId) => {
      try {
        const { version_id, job_ids } = await createStudyVersion(API_PREFIX, documentId, {});
        return { versionId: version_id, jobIds: job_ids };
      } catch (error) {
        const { reason } = error as { reason?: string };
        if (reason === "not_translated") throw new Error("这本书还没有翻好的译文");
        // 别处（书籍详情、另一个窗口）刚开始做：等那一份。
        const running = reason === "study_version_running" ? await pendingStudy(documentId).catch(() => null) : null;
        if (running) return running;
        throw error;
      }
    },
    pending: pendingStudy,
    state: async (jobIds) => {
      const statuses = [...(await jobStatuses(jobIds)).values()];
      if (statuses.some((status) => !isTerminalJobStatus(status))) return "running";
      return statuses.every((status) => status === "succeeded") ? "succeeded" : "failed";
    },
  },
};
