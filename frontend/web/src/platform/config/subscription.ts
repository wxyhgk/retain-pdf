// 「RetainPDF 订阅」当一个翻译服务商选（2026-12-04 用户定）：选了它，提交的翻译和 OCR 都走订阅的中转，
// 不用自己的 Key；换回来就是在设置里再选「自己的 Key」。
//
// 记成开发配置里单独的一个开关（useSubscription），不动用户存好的 Key、地址、模型：阅读页提问照旧用自己的 Key，
// 换回去也不用重填。它不进 TRANSLATION_PROVIDER_OPTIONS —— 那张表里的每一家都有地址和 Key。
import { loadDeveloperStoredConfig } from "./persisted-config.js";
import { isLanSharedPage, runtimeConfig } from "./runtime.js";

export const SUBSCRIPTION_PROVIDER_ID = "retainpdf_subscription";
export const SUBSCRIPTION_LABEL = "RetainPDF 订阅";

/** 邀请码在 QQ 群里找群主要（2026-12-26 用户定）。二维码是按 link 重新画的（README 里那张是手机截图）；换了群，三样一起换。 */
export const QQ_GROUP = {
  number: "1101779791",
  link: "https://qm.qq.com/q/JpbIUzma4u?from=tim",
  qr: "src/assets/qq-group-qr.svg",
};

export function subscriptionSelectedIn(config: unknown): boolean {
  return Boolean(config && typeof config === "object" && (config as { useSubscription?: unknown }).useSubscription === true);
}

/** 现在提交的任务走不走订阅。经局域网共享打开的页面照那台电脑的设置。 */
export function isSubscriptionSelected(): boolean {
  try {
    return subscriptionSelectedIn(isLanSharedPage() ? runtimeConfig.developerConfig : loadDeveloperStoredConfig());
  } catch {
    return false;
  }
}

/** 订阅怎么扣页额度：普通翻译 1 页 1 个，翻译 agent 1 页 3 个，只做 OCR 每 3 页 1 个（向上取整）。和后端开单同一套算法。 */
export type SubscriptionMode = "standard" | "agent" | "ocr";

export function subscriptionCredits(pages: unknown, mode: SubscriptionMode): number {
  const count = Math.max(0, Math.floor(Number(pages) || 0));
  if (mode === "agent") return count * 3;
  return mode === "ocr" ? Math.ceil(count / 3) : count;
}

/** 「要扣 12 页额度」。只做 OCR 写「最多扣」：这台电脑识别过的页不扣；再翻一遍的（again）也是：译文全来自本机缓存的不扣。
 *  页数不知道是空串。 */
export function subscriptionCostText(pages: unknown, mode: SubscriptionMode, again = false): string {
  const credits = subscriptionCredits(pages, mode);
  if (!credits) return "";
  return `${mode === "ocr" || again ? "最多扣" : "要扣"} ${credits.toLocaleString("en-US")} 页额度`;
}
