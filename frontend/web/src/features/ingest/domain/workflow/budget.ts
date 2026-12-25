import { subscriptionCostText, subscriptionCredits, type SubscriptionMode } from "@/platform/config/subscription.js";

const DEEPSEEK_PAGE_PRICE_CNY = 0.015;
const DEEPSEEK_BUDGET_BUFFER = 1.1;
const DEEPSEEK_TOP_UP_URL = "https://platform.deepseek.com/top_up";

function pageRangeCount(pageRanges = "", uploadedPageCount = 0) {
  const total = Math.max(0, Math.floor(Number(uploadedPageCount) || 0));
  const raw = `${pageRanges || ""}`.trim();
  if (!raw) {
    return total;
  }
  const match = raw.match(/^(\d+)(?:-(\d+))?$/);
  if (!match) {
    return total;
  }
  const start = Number(match[1]);
  const end = Number(match[2] || match[1]);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start <= 0 || end < start) {
    return total;
  }
  return Math.max(0, end - start + 1);
}

/** 走「RetainPDF 订阅」时提交前那一句：要扣几页额度、还剩几页。只提醒，不拦（真的不够后端会拒）。 */
export function resolveSubscriptionBudgetState({
  pageRanges = "",
  uploadedPageCount = 0,
  mode = "standard",
  creditsLeft = null,
}: {
  pageRanges?: string;
  uploadedPageCount?: number;
  mode?: SubscriptionMode;
  /** 这一期还剩多少页额度；不知道是 null。 */
  creditsLeft?: number | null;
} = {}) {
  const pageCount = pageRangeCount(pageRanges, uploadedPageCount);
  const cost = subscriptionCostText(pageCount, mode);
  const short = creditsLeft !== null && creditsLeft < subscriptionCredits(pageCount, mode);
  const left = creditsLeft === null ? "" : `，${short ? "只剩" : "还剩"} ${creditsLeft.toLocaleString("en-US")}`;
  return {
    visible: Boolean(cost),
    blocking: false,
    tone: cost && short ? "error" : "",
    message: cost ? `${cost}${left}` : "",
    topUpUrl: "",
  };
}

function money(value: unknown) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return "-";
  }
  return number.toFixed(2);
}

export interface TranslationBudgetStateOptions {
  pageRanges?: string;
  uploadedPageCount?: number;
  balanceCny?: number | null;
  balanceChecked?: boolean;
  needsTranslation?: boolean;
}

export function resolveTranslationBudgetState({
  pageRanges = "",
  uploadedPageCount = 0,
  balanceCny = null,
  balanceChecked = false,
  needsTranslation = true,
}: TranslationBudgetStateOptions = {}) {
  const pageCount = pageRangeCount(pageRanges, uploadedPageCount);
  if (!needsTranslation || pageCount <= 0) {
    return {
      visible: false,
      blocking: false,
      pageCount,
      estimatedCost: 0,
      balanceCny,
      balanceChecked,
      message: "",
      tone: "",
    };
  }
  const estimatedCost = pageCount * DEEPSEEK_PAGE_PRICE_CNY * DEEPSEEK_BUDGET_BUFFER;
  const balance = Number(balanceCny);
  const hasBalance = balanceChecked && Number.isFinite(balance);
  const blocking = hasBalance && balance < estimatedCost;
  const balanceLabel = hasBalance ? `余额 ¥${money(balance)}` : "余额未检测";
  return {
    visible: true,
    blocking,
    pageCount,
    estimatedCost,
    balanceCny: hasBalance ? balance : null,
    balanceChecked,
    tone: blocking ? "error" : hasBalance ? "valid" : "",
    message: `预计 ¥${money(estimatedCost)} · ${pageCount} 页 · ${balanceLabel}`,
    topUpUrl: DEEPSEEK_TOP_UP_URL,
  };
}

