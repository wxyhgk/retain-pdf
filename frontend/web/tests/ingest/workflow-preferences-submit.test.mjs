/** 用户偏好从「添加 PDF」弹窗一路到提交载荷：整张偏好表按表搬运，中间不逐个字段列。
 *
 * 以前一个选项要在 store、ui 窄口类型、app 两份类型、build-home-services、
 * create-workflow-upload、contracts、payload-assembly、payload 里各写一遍；
 * 漏一处，界面上能选、提交时却没带上，测试也不一定发现。这里从主页真实装配走一遍。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { click, makeDom } from "../helpers/dom.mjs";
import { waitFor } from "../helpers/async.mjs";
import { bootHomeApp } from "../helpers/home-app.mjs";

test("弹窗里改的偏好出现在提交载荷里", async () => {
  const dom = makeDom("?mock=parallel");
  const { services, root, host } = await bootHomeApp(dom);
  try {
    const workflowFeature = services.features.workflowFeature;
    assert.ok(workflowFeature?.collectRunPayload, "前提：主页装配出了工作流功能");

    services.workflowView.setPreference("translationQuality", "refined");
    const payload = workflowFeature.collectRunPayload();
    assert.equal(payload.translation?.engine, "agent", "精翻 = 翻译 agent");
    assert.equal("preparation" in (payload.translation || {}), false);
    assert.equal("engine" in (payload.render || {}), false, "排版引擎没得选，不发 engine");

    assert.equal("tables" in (workflowFeature.collectRunPayload().translation || {}), false, "默认不发 tables");
    services.workflowView.setPreference("tableTranslation", "translate");
    assert.equal(workflowFeature.collectRunPayload().translation?.tables, "translate");
    services.workflowView.setPreference("tableTranslation", "keep");

    assert.equal(workflowFeature.collectRunPayload().translation?.custom_rules_text, "");
    services.workflowView.setPreference("instructions", "用大白话");
    assert.equal(workflowFeature.collectRunPayload().translation?.custom_rules_text, "用大白话");
    services.workflowView.setPreference("instructions", "");
  } finally {
    root.unmount();
    services.dispose();
    host.remove();
  }
});

test("走订阅：传完文件再换「普通 / Agent」，要扣几页那一句跟着变", async () => {
  const dom = makeDom("?mock=parallel");
  dom.window.localStorage.setItem("retainpdf.developer.config.v1", JSON.stringify({ useSubscription: true }));
  const { services, root, host } = await bootHomeApp(dom);
  try {
    services.workflowView.setPreference("translationQuality", "standard");
    dom.window.document.dispatchEvent(new dom.window.CustomEvent("retainpdf:open-translation-workflow"));
    const agent = await waitFor(() => dom.window.document.querySelector('.upload-enchant-engine-item[data-engine="agent"]'));
    services.ports.uploadStatePort.setUpload({ uploadId: "up-1", uploadedPageCount: 10 });
    services.features.workflowFeature.refreshSubmitControls();
    // 看画出来的字，不看 store：以前 store 是对的、界面慢一拍（2026-12-25 联调查到）。
    const note = () => dom.window.document.querySelector(".translation-budget-note")?.textContent || "";
    await waitFor(() => /要扣 10 页额度/.test(note()));
    click(dom, agent);
    await waitFor(() => /要扣 30 页额度/.test(note()));
  } finally {
    root.unmount();
    services.dispose();
    host.remove();
  }
});
