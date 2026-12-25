// 「RetainPDF 订阅」：扣几页怎么算、重跑类请求怎么带、被拒时说什么。
import test from "node:test";
import assert from "node:assert/strict";
import { subscriptionCostText, subscriptionCredits, subscriptionSelectedIn } from "../../src/platform/config/subscription.js";
import { withCurrentTranslationSecret } from "../../src/platform/api/translation-secret.js";
import { creditsShortText, pagesToProcess, resumeCostText, retranslateMode, translateCostText } from "../../src/features/book-detail/domain/subscription-cost.js";
import { isRefusedSubmission, refusedSubmissionError } from "@retainpdf/api/http";

test("页额度：普通 1 页 1 个，agent 3 个，只做 OCR 每 3 页 1 个向上取整", () => {
  assert.equal(subscriptionCredits(10, "standard"), 10);
  assert.equal(subscriptionCredits(10, "agent"), 30);
  assert.equal(subscriptionCredits(10, "ocr"), 4);
  assert.equal(subscriptionCredits(undefined, "agent"), 0);
  assert.equal(subscriptionCostText(1200, "standard"), "要扣 1,200 页额度");
  assert.equal(subscriptionCostText(10, "ocr"), "最多扣 4 页额度", "识别过的页不扣，所以是最多");
  assert.equal(subscriptionCostText(0, "standard"), "", "不知道几页就不写");
});

test("只有写明 true 才算选了订阅", () => {
  assert.equal(subscriptionSelectedIn({ useSubscription: true }), true);
  for (const config of [null, {}, { useSubscription: false }, { useSubscription: "true" }]) assert.equal(subscriptionSelectedIn(config), false);
});

test("书详情：指定页码按填的算，填错不写；沿用原来的翻译方式照原任务", () => {
  assert.equal(pagesToProcess({ pageCount: 88 }), 88);
  assert.equal(pagesToProcess({ rangeOn: true, pageSpec: "1-5, 8", pageCount: 88 }), 6);
  assert.equal(pagesToProcess({ rangeOn: true, pageSpec: "90", pageCount: 88 }), 0);
  assert.equal(translateCostText({ pageCount: 24 }), "要扣 24 页额度");
  assert.equal(translateCostText({ pageCount: 24, agentByDefault: true }, true), "最多扣 72 页额度");
  // 自己 Key 的任务改走订阅接着翻：照停下的那个任务的翻译方式和它选的页，不看设置里现在选的。
  const jobs = [{ job_id: "a", engine: "agent", pages: [1, 2, 3] }, { job_id: "c", engine: "classic", pages: [] }];
  assert.equal(resumeCostText({ jobs }, "a", 24), "要扣 9 页额度");
  assert.equal(resumeCostText({ jobs }, "c", 24), "要扣 24 页额度");
  assert.equal(resumeCostText(null, "a", 24), "要扣 24 页额度");
  assert.equal(retranslateMode("", true), "agent");
  assert.equal(retranslateMode("terms", true), "standard");
  assert.equal(retranslateMode("refined", false), "agent");
});

test("续跑、重跑：选了订阅带 subscription: true，不带密钥；调用方自己写明了就不动", () => {
  const current = { baseUrl: "https://api.deepseek.com/v1", modelApiKey: "test-key", translationCredentialRef: "", subscription: true };
  assert.deepEqual(
    withCurrentTranslationSecret({ overrides: { translation: { workers: 4 } } }, { current }),
    { overrides: { translation: { workers: 4, subscription: true } } },
  );
  const own = { overrides: { translation: { subscription: false, api_key: "test-own" } } };
  assert.equal(withCurrentTranslationSecret(own, { current }), own);
});

test("后端拒收：额度不够、没激活、被解绑都给能照着做的中文，不当成没提交成的网络错", () => {
  for (const [status, reason, text] of [
    [402, "insufficient_credits", /额度不够/],
    [402, "no_subscription", /到期/],
    [409, "subscription_not_activated", /激活/],
    [409, "device_revoked", /重新激活/],
    [409, "too_many_open_orders", /3 个/],
  ]) {
    const error = refusedSubmissionError(status, { code: status, message: "x", error: { details: { reason } } });
    assert.ok(error, reason);
    assert.match(error.message, text);
    assert.equal(isRefusedSubmission(error), true, reason);
  }
});

test("挑页翻译会拆成几单：交之前按总页数比一次；不知道还剩多少就不拦", () => {
  assert.equal(creditsShortText(10, "agent", 29), "要扣 30 页额度，只剩 29，少选几页再试。");
  assert.equal(creditsShortText(10, "agent", 30), "");
  assert.equal(creditsShortText(10, "standard", null), "");
});
