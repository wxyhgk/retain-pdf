// 「学习版」：译文里换进一部分原文的英文词，做成单独的一份译文（POST /documents/:id/study-version）。按词典换，不调模型。
// 一本书一份：换了难度再生成，还是那一份。纯函数，单测直接覆盖。
import type { CreateStudyVersionInput, TranslationVersionView, TranslationVersionsView } from "@retainpdf/contracts/library-documents";

import { isStudyVersion } from "./translation-versions-model.js";

export type StudyLevel = "cet4" | "cet6" | "ielts";
export type StudyChoice = { level: StudyLevel; general: boolean; terms: boolean };

/** 这一档和更难的词才换。 */
export const STUDY_LEVELS: ReadonlyArray<{ value: StudyLevel; label: string }> = [
  { value: "cet4", label: "四级起" },
  { value: "cet6", label: "六级起" },
  { value: "ielts", label: "雅思起" },
];

export const DEFAULT_STUDY_CHOICE: StudyChoice = { level: "cet6", general: true, terms: true };

/** 这本书的学习版；没有、隐藏了是 null。 */
export function studyVersionOf(view: TranslationVersionsView | null | undefined): TranslationVersionView | null {
  return view?.versions.filter((version) => isStudyVersion(version) && !version.hidden).at(-1) ?? null;
}

/** 有译文才谈得上学习版。 */
export function canStudy(view: TranslationVersionsView | null | undefined): boolean {
  return Boolean(view?.versions.some((version) => !isStudyVersion(version)));
}

/** 上次按哪一档生成的（后端把它写在名字里），再打开时停在那一档。 */
export function studyLevelOf(version: TranslationVersionView | null): StudyLevel {
  return STUDY_LEVELS.find(({ label }) => version?.name.includes(label))?.value ?? DEFAULT_STUDY_CHOICE.level;
}

export function studyInput({ level, general, terms }: StudyChoice): CreateStudyVersionInput {
  return { study: { level, general, terms } };
}

const REASONS: Record<string, string> = {
  not_translated: "这本书还没有翻好的译文，翻完再生成。",
  study_version_running: "学习版正在生成，等它做完。",
};

export function studyErrorText(error: unknown): string {
  const { reason, message } = (error ?? {}) as { reason?: string; message?: string };
  return REASONS[reason ?? ""] ?? (message || "生成学习版失败，请稍后重试。");
}
