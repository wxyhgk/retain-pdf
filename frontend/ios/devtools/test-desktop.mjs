// 界面测试用的「电脑」：真后端（临时数据目录）+ 桌面版真的局域网网关（lan-share.js），不碰你自己的书库。
//   node frontend/ios/devtools/test-desktop.mjs          起好后打印 READY 和链接，Ctrl-C 关掉、删掉临时目录
// 环境变量：RETAIN_TEST_RUST_API=<rust_api 可执行文件>（默认 target/debug/rust_api）、RETAIN_TEST_LAN=1（在局域网上听，真机用）
// 假的只有译文，因为真翻译要花钱：
// - 「翻好的一本」：译文用现成的 PDF 顶上；
// - 「马上翻好的一本」：点了翻译，六秒后就算翻好；第一次的回音故意丢掉，每来一单打印一行 ORDER（应该只有一行）；
// - 「没翻译的一本」：翻译请求真的发给后端，它会在 OCR 那步失败。
import { spawn } from "node:child_process";
import { createReadStream, mkdtempSync, openAsBlob, rmSync, statSync } from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const { createLanShare } = createRequire(import.meta.url)(path.join(repo, "frontend/desktop/src/main/lan-share.js"));
const fixtures = path.join(repo, "tests/fixtures/pdfs");
const KEY = "ios-ui-test-key", TOKEN = "0123456789abcdef0123456789abcdef0123456789abcdef";
const BACKEND = 41980, SHIM = 41981, LAN = 40180, JOB = "ios-ui-test-job", LIVE = "ios-ui-test-live";
const data = mkdtempSync(path.join(tmpdir(), "retainpdf-ios-"));

const backend = spawn(process.env.RETAIN_TEST_RUST_API || path.join(repo, "target/debug/rust_api"), {
  cwd: path.join(repo, "backend/api"),
  env: { ...process.env, RUST_API_DATA_ROOT: data, RUST_API_KEYS: KEY, RUST_API_PORT: `${BACKEND}`, RUST_API_SIMPLE_PORT: `${BACKEND + 5}`, RUST_API_BIND_HOST: "127.0.0.1", RUST_LOG: "warn" },
  stdio: ["ignore", "ignore", "inherit"],
});
function quit(code = 0) { process.exit(code); }
// 怎么退的都收尾，崩了也不留下没人管的后端。
process.on("exit", () => { backend.kill(); rmSync(data, { recursive: true, force: true }); });
process.on("SIGINT", () => quit());
process.on("SIGTERM", () => quit());
process.on("SIGHUP", () => quit());
backend.on("exit", (code) => { console.error(`后端退出了（${code}）`); quit(1); });

const api = (url, init = {}) => fetch(`http://127.0.0.1:${BACKEND}${url}`, { ...init, headers: { "x-api-key": KEY, ...init.headers } });
for (let i = 0; ; i += 1) {
  if (await api("/health").then((r) => r.ok, () => false)) break;
  if (i > 100) { console.error("后端没起来"); quit(1); }
  await new Promise((resolve) => setTimeout(resolve, 200));
}

const books = {};
for (const [name, title] of [["babeldoc-10p", "没翻译的一本"], ["editable-tables", "马上翻好的一本"], ["s41524-tibetan-plateau-21p", "翻好的一本"]]) {
  const form = new FormData();
  form.append("file", await openAsBlob(path.join(fixtures, `${name}.pdf`), { type: "application/pdf" }), `${name}.pdf`);
  const { data: upload } = await (await api("/api/v1/uploads", { method: "POST", body: form })).json();
  books[title] = upload.document_id;
  await api(`/api/v1/documents/${upload.document_id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ title }) });
}
const translated = books["翻好的一本"], translatedPDF = path.join(fixtures, "lda-lithiation-zh-17p.pdf");
const live = books["马上翻好的一本"];
let started = 0;
const percent = () => Math.min(100, Math.round((Date.now() - started) / 60));
const patch = (book) => {
  if (book?.document_id === translated) return { ...book, has_translation: true };
  if (book?.document_id === live && started) return { ...book, active_job_id: LIVE, has_translation: percent() === 100 };
  return book;
};
const liveJob = () => ({
  job_id: LIVE, display_name: "", workflow: "book", status: percent() === 100 ? "succeeded" : "running",
  stage_snapshot: { display_stage: "translating", progress: { current: percent(), total: 100, percent: percent(), unit: "block" } },
});

http.createServer(async (request, response) => {
  const url = new URL(request.url, "http://x");
  const json = (value) => { response.writeHead(200, { "content-type": "application/json" }); response.end(JSON.stringify(value)); };
  if (request.method === "POST" && url.pathname === `/api/v1/documents/${live}/translate`) {
    console.log(`ORDER ${request.headers["idempotency-key"]}`);
    request.resume();
    if (!started) { started = Date.now(); return request.socket.destroy(); }
    return json({ code: 0, data: liveJob() });
  }
  const asked = url.pathname === "/api/v1/jobs" ? (url.searchParams.get("job_ids") || "").split(",") : [];
  if (asked.includes(LIVE)) {
    const rest = asked.filter((id) => id !== LIVE);
    const others = rest.length ? (await (await api(`/api/v1/jobs?job_ids=${rest}&limit=200&include_live_stage=true`)).json()).data.items : [];
    return json({ code: 0, data: { items: [liveJob(), ...others] } });
  }
  const reading = url.pathname.match(/^\/api\/v1\/documents\/(\w+)\/reading$/)?.[1];
  if (reading === translated || (reading === live && started && percent() === 100)) return json({ code: 0, data: { job_id: JOB, merged: false, contributing_job_ids: [JOB], version_id: null } });
  if (/\/translation-versions$/.test(url.pathname)) return json({ code: 0, data: { current_version_id: null, versions: [] } });
  if (url.pathname === `/api/v1/jobs/${JOB}/files/output/translated.pdf`) {
    const etag = '"translated-1"';
    if (request.headers["if-none-match"] === etag) { response.writeHead(304, { etag }); return response.end(); }
    response.writeHead(200, { "content-type": "application/pdf", etag, "content-length": statSync(translatedPDF).size });
    return createReadStream(translatedPDF).pipe(response);
  }
  const forward = http.request({ host: "127.0.0.1", port: BACKEND, path: request.url, method: request.method, headers: request.headers }, async (reply) => {
    if (request.method === "GET" && /^\/api\/v1\/documents(\/[0-9a-f]+)?$/.test(url.pathname) && reply.statusCode === 200) {
      const chunks = [];
      for await (const chunk of reply) chunks.push(chunk);
      const body = JSON.parse(Buffer.concat(chunks));
      body.data = body.data.documents ? { ...body.data, documents: body.data.documents.map(patch) } : patch(body.data);
      return json(body);
    }
    response.writeHead(reply.statusCode, reply.headers);
    reply.pipe(response);
  });
  forward.on("error", () => response.destroy());
  request.pipe(forward);
}).listen(SHIM, "127.0.0.1");

const share = createLanShare({
  frontendRoot: () => path.join(repo, "frontend/web"),
  getBackendBase: () => `http://127.0.0.1:${SHIM}`,
  getDesktopApiKey: () => KEY,
  // 假 Key，OCR 指到本机一个没人听的端口：任务能建，跑到 OCR 就失败，什么都不会发出去。
  getRuntimeConfig: () => ({ ocrProvider: "paddle", paddleToken: "fake", paddleApiUrl: "http://127.0.0.1:9", modelApiKey: "fake", developerConfig: { baseUrl: "http://127.0.0.1:9/v1", model: "fake" } }),
  loadState: () => ({ enabled: true, token: TOKEN }),
  saveState: () => {},
  renderQr: () => "",
  preferredPort: LAN,
  host: process.env.RETAIN_TEST_LAN ? "0.0.0.0" : "127.0.0.1",
});
await share.start();
console.log(`READY http://127.0.0.1:${share.status().port}/?k=${TOKEN}`);
