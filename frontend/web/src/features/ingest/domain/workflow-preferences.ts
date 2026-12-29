// 「添加 PDF」弹窗里用户的长期偏好：一张定义表，每个选项一行（本机存储的键 + 取值校验）。
//
// 加一个选项只动三处：这张表加一行、TranslationOptionsPanel 加一个下拉、
// workflow/payload.ts 把它映射成后端字段。store、提交流程、应用层都是按整张表搬运的，
// 不用跟着改。（以前加一个下拉要改 9 个文件。）
//
// 选了「统一术语」的人通常每本都要，所以记在本机；读写 localStorage 失败（隐私模式等）
// 就退回默认值，不影响提交，本次会话里照样生效（值同时在 store 里）。

/**
 * 翻译质量档位（背后映射到 translation.preparation 等字段，见 workflow/payload.ts 的
 * translationQualityFields）：
 * - standard：直接翻译，和以前完全一样；
 * - terms：先通读全书生成术语表和风格指南，再带着它们翻译（preparation=terms+style）；
 * - refined：精翻 = 翻译 agent（engine=agent）：先通读全文，再逐页翻译并审校，自带统一术语。
 *   2026-11-18 以前精翻是现有流程上的编辑部（preparation=editorial、refine=editorial），已不再从这里发。
 */
export type TranslationQuality = "standard" | "terms" | "refined";

export function normalizeTranslationQuality(value: unknown): TranslationQuality {
  return value === "terms" || value === "refined" ? value : "standard";
}

/**
 * 表格翻译（translation.tables，2026-11-22 接入，试验）。keep 一个字段都不发，后端缺省保留原文；
 * translate = 正文翻完后由表格 agent 逐张翻（只翻有文字层的表），阅读页和译文 PDF 都换；排不进原来的框的表留原文。
 */
export type TableTranslation = "keep" | "translate";

export function normalizeTableTranslation(value: unknown): TableTranslation {
  return value === "translate" ? "translate" : "keep";
}

/**
 * 翻译要求（translation.custom_rules_text）：用户用自己的话写的语气、详略，普通和 Agent 都听。空的不影响翻译。
 * 这里不去掉首尾空格，边打字边存，去了就打不出空格；发请求时再去。
 */
export const TRANSLATION_INSTRUCTIONS_MAX = 2000;

export function normalizeTranslationInstructions(value: unknown): string {
  return typeof value === "string" ? value.slice(0, TRANSLATION_INSTRUCTIONS_MAX) : "";
}

const WORKFLOW_PREFERENCE_SPECS = {
  translationQuality: { storageKey: "retainpdf.translationQuality", normalize: normalizeTranslationQuality },
  tableTranslation: { storageKey: "retainpdf.tableTranslation", normalize: normalizeTableTranslation },
  instructions: { storageKey: "retainpdf.translationInstructions", normalize: normalizeTranslationInstructions },
} as const satisfies Record<string, { storageKey: string; normalize: (value: unknown) => string }>;

type Specs = typeof WORKFLOW_PREFERENCE_SPECS;
export type WorkflowPreferenceKey = keyof Specs;
export type WorkflowPreferences = { [K in WorkflowPreferenceKey]: ReturnType<Specs[K]["normalize"]> };

const PREFERENCE_KEYS = Object.keys(WORKFLOW_PREFERENCE_SPECS) as WorkflowPreferenceKey[];

export function isWorkflowPreferenceKey(key: unknown): key is WorkflowPreferenceKey {
  return typeof key === "string" && Object.hasOwn(WORKFLOW_PREFERENCE_SPECS, key);
}

export function normalizeWorkflowPreference<K extends WorkflowPreferenceKey>(key: K, value: unknown): WorkflowPreferences[K] {
  return WORKFLOW_PREFERENCE_SPECS[key].normalize(value) as WorkflowPreferences[K];
}

function readStored(key: WorkflowPreferenceKey): unknown {
  try {
    if (typeof localStorage !== "undefined") return localStorage.getItem(WORKFLOW_PREFERENCE_SPECS[key].storageKey);
  } catch {}
  return null;
}

export function loadWorkflowPreferences(): WorkflowPreferences {
  return Object.fromEntries(
    PREFERENCE_KEYS.map((key) => [key, normalizeWorkflowPreference(key, readStored(key))]),
  ) as WorkflowPreferences;
}

export function saveWorkflowPreference(key: WorkflowPreferenceKey, value: string) {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(WORKFLOW_PREFERENCE_SPECS[key].storageKey, value);
  } catch {}
}

/** 上传弹窗的「普通 / Agent」：Agent = refined（翻译 agent）。 */
export function isAgentTranslation(quality: TranslationQuality): boolean {
  return quality === "refined";
}

/** 点了普通还是 Agent → 翻译质量。点普通时原来是「统一术语」就留着。 */
export function qualityForEngine(engine: string, current: TranslationQuality): TranslationQuality {
  if (engine === "agent") return "refined";
  return current === "refined" ? "standard" : current;
}
