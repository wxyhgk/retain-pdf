// 走「RetainPDF 订阅」时提交什么、提交前写什么：不带自己的地址、模型、Key 和 OCR Token。
import test from "node:test";
import assert from "node:assert/strict";
import { createWorkflowPayloadAssembly } from "../../src/features/ingest/domain/workflow/payload-assembly.js";
import { resolveSubscriptionBudgetState } from "../../src/features/ingest/domain/workflow/budget.js";

const constants = { DEFAULT_MODEL_VERSION: "v", DEFAULT_LANGUAGE: "ch", WORKFLOW_BOOK: "book", WORKFLOW_TRANSLATE: "translate", WORKFLOW_OCR: "ocr" };
const SECRETS = /sk-own|own-ocr-token|deepseek|paddle/i;

function assembly({ subscription, quality = "standard", ocrOnly = false }) {
  return createWorkflowPayloadAssembly({
    constants,
    developerConfigWithDefaults: () => ({ workflow: "book", baseUrl: "https://api.deepseek.com/v1", model: "deepseek-v4", workers: 50 }),
    isOcrOnlyMode: () => ocrOnly,
    currentPageRanges: () => "1-3",
    getUploadState: () => ({ uploadId: "up-1" }),
    workflowNeedsUpload: () => true,
    workflowUsesRenderStage: () => true,
    defaultPaddleApiUrl: () => "",
    defaultOcrProvider: () => "paddle",
    defaultPaddleToken: () => "",
    defaultModelApiKey: () => "",
    readSubmitValues: () => ({ ocrProvider: "paddle", ocrToken: "own-ocr-token", modelApiKey: "sk-own", preferences: { translationQuality: quality } }),
    usesSubscription: () => subscription,
  });
}

test("翻译：只有 subscription: true 和界面上选的，自己的一套一个都不发", () => {
  const config = assembly({ subscription: true, quality: "refined" }).buildTranslateJobConfig("1-3");
  assert.equal(config.translation.subscription, true);
  assert.equal(config.translation.engine, "agent");
  for (const field of ["model", "base_url", "api_protocol", "api_key", "credential_ref", "workers", "thinking"]) {
    assert.equal(field in config.translation, false, field);
  }
  assert.deepEqual(config.ocr, { page_ranges: "1-3" });
  assert.doesNotMatch(JSON.stringify(config), SECRETS);
});

test("没选订阅：请求里没有 subscription，照旧带自己的 Key", () => {
  const config = assembly({ subscription: false }).buildTranslateJobConfig("");
  assert.equal("subscription" in config.translation, false);
  assert.equal(config.translation.api_key, "sk-own");
});

test("只做 OCR：没有翻译段，也要带 translation.subscription 告诉后端", () => {
  const config = assembly({ subscription: true, ocrOnly: true }).buildOcrJobConfig("1-3");
  assert.deepEqual(config.translation, { subscription: true });
  assert.doesNotMatch(JSON.stringify(config), SECRETS);
});

test("提交前那一句：要扣几页、还剩几页；不够标红但不拦；不知道余额就不写", () => {
  const state = (options) => resolveSubscriptionBudgetState({ uploadedPageCount: 30, ...options });
  assert.equal(state({ creditsLeft: 1000 }).message, "要扣 30 页额度，还剩 1,000");
  const short = state({ mode: "agent", creditsLeft: 50 });
  assert.equal(short.message, "要扣 90 页额度，只剩 50");
  assert.equal(short.tone, "error");
  assert.equal(short.blocking, false);
  assert.equal(state({ mode: "ocr", pageRanges: "1-4" }).message, "最多扣 2 页额度");
  assert.equal(resolveSubscriptionBudgetState({}).visible, false, "还没上传");
});
