/** 「从断点继续」走真实接口时必须带 /api/v1 前缀。
 *
 * 事故：书籍详情调 resumeJob(jobId) / fetchResumePlan(jobId) 时没传接口前缀，请求打到
 * /jobs/:id/resume（少了 /api/v1；现在的地址是 /jobs/:id/actions/resume），一律 404；外面的 catch 把它静默降级成显式重跑，
 * 于是「失败先断点恢复」从没在线上生效过，测试也全绿（测试都注入了替身）。
 * 这里不注入替身，直接看发出去的 URL。 */
import test from "node:test";
import assert from "node:assert/strict";
import { makeDom } from "../helpers/dom.mjs";
import { waitFor } from "../helpers/async.mjs";

test("默认实现读续跑计划、提交续跑，URL 都带 /api/v1", async () => {
  const dom = makeDom("", { html: "<!doctype html><html><body><div id='root'></div></body></html>" });
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { useBookDetailResume } = await import("../../src/features/book-detail/ui/use-book-detail-resume.js");
  const urls = [];
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url, init = {}) => {
    const method = `${init?.method || "GET"}`.toUpperCase();
    urls.push(`${url}`);
    requests.push({ url: `${url}`, method });
    const body = method === "GET" && `${url}`.endsWith("/actions/resume")
      ? { code: 0, data: { can_resume: true, from_stage: "render" } }
      : { code: 0, data: { job_id: "job-1", status: "queued" } };
    return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
  };
  let api = null;
  const submitted = [];
  function Probe() {
    api = useBookDetailResume({
      open: true,
      job: { job_id: "job-1", status: "failed", document_id: "doc-1" },
      onJobSubmitted: (job) => submitted.push(job),
    });
    return null;
  }
  const root = createRoot(dom.window.document.getElementById("root"));
  try {
    root.render(React.createElement(Probe));
    await waitFor(() => api?.plan?.from_stage === "render", "读到续跑计划");
    await api.resume();
    // 续跑计划（GET）和提交续跑（POST）现在同一个地址 /actions/resume，按方法区分。
    const planUrl = requests.find((r) => r.method === "GET" && r.url.endsWith("/actions/resume"))?.url;
    const resumeUrl = requests.find((r) => r.method === "POST" && r.url.endsWith("/actions/resume"))?.url;
    assert.match(planUrl || "", /\/api\/v1\/jobs\/job-1\/actions\/resume$/, `续跑计划请求少了接口前缀：${planUrl}`);
    assert.match(resumeUrl || "", /\/api\/v1\/jobs\/job-1\/actions\/resume$/, `续跑请求少了接口前缀：${resumeUrl}`);
    assert.equal(submitted[0]?.job_id, "job-1");
    assert.equal(submitted[0]?.source_job_id, "job-1");
  } finally {
    globalThis.fetch = originalFetch;
    root.unmount();
    dom.window.close();
  }
});

test("上一单还没结完：隔一会儿重读续跑计划，结完就停", async () => {
  const dom = makeDom("", { html: "<!doctype html><html><body><div id='root'></div></body></html>" });
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { useBookDetailResume } = await import("../../src/features/book-detail/ui/use-book-detail-resume.js");
  let reads = 0;
  const fetchResumePlan = async () => {
    reads += 1;
    if (reads === 3) throw new Error("断了一下");
    const settling = reads < 3;
    return { can_resume: true, from_stage: "translate", subscription_charge: { credits: settling ? 36 : 33, already_charged: settling ? 0 : 3, full_price: 36, settling } };
  };
  let api = null;
  function Probe({ jobId }) {
    api = useBookDetailResume({ open: true, job: { job_id: jobId, status: "canceled" }, fetchResumePlan, settlingRetryMs: 5 });
    return null;
  }
  const root = createRoot(dom.window.document.getElementById("root"));
  try {
    root.render(React.createElement(Probe, { jobId: "job-1" }));
    await waitFor(() => reads === 3, "重读了两次");
    await new Promise((resolve) => setTimeout(resolve, 40));
    // 重读失败：留着手上这份，不再读。
    assert.equal(reads, 3);
    assert.equal(api.plan.subscription_charge.credits, 36);
    root.render(React.createElement(Probe, { jobId: "job-2" }));
    await waitFor(() => api.plan?.subscription_charge.credits === 33, "读到结完的数");
    await new Promise((resolve) => setTimeout(resolve, 40));
    assert.equal(reads, 4);
  } finally {
    root.unmount();
    dom.window.close();
  }
});
