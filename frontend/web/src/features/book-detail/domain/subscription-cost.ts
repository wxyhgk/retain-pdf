// 走「RetainPDF 订阅」时，书详情里每个动作要扣多少页额度。纯函数，单测直接覆盖。
// 怎么扣（普通 1 页 1 个、agent 3 个、只做 OCR 每 3 页 1 个）在 platform/config/subscription.ts，这里只管算哪些页、哪种翻译。
import { subscriptionCostText, subscriptionCredits, type SubscriptionMode } from "@/platform/config/subscription.js";
import type { TranslationCoverageView } from "@/platform/api/index.js";
import { parsePageSelection } from "./page-selection.js";

/** 这次处理几页：开了「指定页码」按填的算（没填对是 0），没开是整本。 */
export function pagesToProcess(range: { rangeOn?: boolean; pageSpec?: string; pageCount?: number }): number {
  const total = Number(range.pageCount) || 0;
  if (!range.rangeOn) return total;
  const picked = parsePageSelection(range.pageSpec ?? "", total);
  return picked.ok ? picked.pages.length : 0;
}

/** 翻译整本（或选定的页），照设置里的翻译方式算。从头再来（again）写「最多扣」。 */
export function translateCostText(
  translation: { rangeOn?: boolean; pageSpec?: string; pageCount?: number; agentByDefault?: boolean },
  again = false,
): string {
  return subscriptionCostText(pagesToProcess(translation), translation.agentByDefault ? "agent" : "standard", again);
}

/**
 * 停下的任务原来用自己的 Key、现在改走订阅接着翻：第一次开单，按那个任务选的页全部扣，已经翻好的也算。
 * 原来就走订阅的，要扣多少由后端的续跑计划给（subscription_charge，见 job-resume-model.ts）。
 */
export function resumeCostText(coverage: TranslationCoverageView | null | undefined, jobId: string, pageCount: number): string {
  const job = coverage?.jobs.find((item) => item.job_id === jobId);
  return subscriptionCostText(job?.pages.length || pageCount, job?.engine === "agent" ? "agent" : "standard");
}

/** 重新翻译按哪种扣：选了翻译方式照选的，「沿用原来的」照原任务。 */
export function retranslateMode(quality: string, currentAgent: boolean): SubscriptionMode {
  if (quality) return quality === "refined" ? "agent" : "standard";
  return currentAgent ? "agent" : "standard";
}

/**
 * 挑页翻译可能被后端拆成几个任务、一个任务一单（translate_plan.rs）：额度不够时前几段建了、后面的才被拒。
 * 交之前按总页数比一次，不够就不交，返回写给用户的一句；够、或者不知道还剩多少，返回空串。
 */
export function creditsShortText(pages: number, mode: SubscriptionMode, creditsLeft: number | null | undefined): string {
  if (typeof creditsLeft !== "number" || subscriptionCredits(pages, mode) <= creditsLeft) return "";
  return `${subscriptionCostText(pages, mode)}，只剩 ${creditsLeft.toLocaleString("en-US")}，少选几页再试。`;
}

export { subscriptionCostText };
