// 走「RetainPDF 订阅」时发什么：只有 subscription: true 和用户在界面上选的（翻译方式、表格、术语表……）。
// 地址、模型、协议、思考深度、Key，以及 OCR 用哪家、Token，都由后端换成订阅自己的，一个都不发。
import type { TranslationInput } from "@retainpdf/contracts/create-job";

const OWN_CONNECTION_FIELDS = ["model", "base_url", "api_protocol", "thinking", "api_key", "credential_ref", "workers"] as const;

export function subscriptionTranslation(translation: TranslationInput): TranslationInput {
  const next: TranslationInput = { ...translation, subscription: true };
  // 并发数也是给自己那家 Key 调的，不带过去。
  for (const field of OWN_CONNECTION_FIELDS) delete next[field];
  return next;
}

export function subscriptionOcr(pageRanges = "") {
  return { page_ranges: pageRanges };
}
