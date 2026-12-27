#!/usr/bin/env node
// 边看边改的开发页面：npm run live  →  http://127.0.0.1:40300
//
// 改了源码（页面、组件包、样式）页面自己更新，不用构建，也不动 dist/。/api 转给后端（默认 41000，--api 换地址），
// 密钥在这里加，不进页面。配合「指点」扩展用：按住 ⌥ 点元素说哪里要改，见 docs/core/contributing/frontend.md。
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";

import { PAGE_BUNDLES } from "../build-js-bundle.mjs";
import { REPO_ROOT, WEB_ROOT, watchScripts, watchStyles } from "./bundler.mjs";
import { PLACEHOLDER_KEY, isOwnRequest, withBackendKey } from "./guard.mjs";

const option = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
const PORT = Number(option("--port", 40300));
const API = new URL(option("--api", process.env.RETAINPDF_LIVE_API || "http://127.0.0.1:41000"));
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), "retainpdf-live-"));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".json": "application/json", ".map": "application/json", ".woff2": "font/woff2", ".wasm": "application/wasm", ".md": "text/markdown" };
const TEXT = /^(text|application\/json|image\/svg)/;

/** 后端密钥：环境变量，或者（主检出的）runtime-config.local.js。 */
function backendKey() {
  if (process.env.RETAINPDF_LIVE_API_KEY) return process.env.RETAINPDF_LIVE_API_KEY;
  const common = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: REPO_ROOT, encoding: "utf8" }).trim();
  for (const root of [REPO_ROOT, path.dirname(common)]) {
    const config = path.join(root, "frontend/web/runtime-config.local.js");
    const key = fs.existsSync(config) && /xApiKey:\s*"([^"]+)"/.exec(fs.readFileSync(config, "utf8"))?.[1];
    if (key) return key;
  }
  return "";
}
const KEY = backendKey();

const listeners = new Set();
const broadcast = (event, data = {}) => {
  for (const response of listeners) response.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
};

const upstreamHeaders = (headers) => ({ ...headers, host: API.host, ...(KEY ? { "x-api-key": KEY } : {}) });

function proxy(request, response) {
  const target = { hostname: API.hostname, port: API.port, path: withBackendKey(request.url, KEY), method: request.method, headers: upstreamHeaders(request.headers) };
  const upstream = http.request(target, (answer) => {
    response.writeHead(answer.statusCode, answer.headers);
    answer.pipe(response);
  });
  upstream.on("error", (error) => {
    if (!response.headersSent) response.writeHead(502, { "content-type": "text/plain; charset=utf-8" });
    response.end(`后端 ${API.origin} 连不上：${error.message}`);
  });
  response.on("close", () => upstream.destroy());
  request.pipe(upstream);
}

function proxySocket(request, socket, head) {
  if (!isOwnRequest(request.headers, PORT) || !request.url.startsWith("/api/")) return socket.destroy();
  const upstream = net.connect(Number(API.port), API.hostname, () => {
    const lines = Object.entries(upstreamHeaders(request.headers)).map(([name, value]) => `${name}: ${value}`);
    upstream.write(`${request.method} ${withBackendKey(request.url, KEY)} HTTP/1.1\r\n${lines.join("\r\n")}\r\n\r\n`);
    upstream.write(head);
    socket.pipe(upstream).pipe(socket);
  });
  upstream.on("error", () => socket.destroy());
  return socket.on("error", () => upstream.destroy());
}

function send(response, status, type, body) {
  response.writeHead(status, { "content-type": `${type}; charset=utf-8`, "cache-control": "no-store" });
  response.end(body);
}

function serveFile(response, pathname) {
  const inside = (root, relative) => {
    const file = path.resolve(root, `./${relative}`);
    return file.startsWith(root + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
  };
  const relative = decodeURIComponent(pathname).replace(/^\/+/, "") || "index.html";
  const file = (relative.startsWith("dist/") && inside(OUT, relative.slice(5))) || inside(WEB_ROOT, relative);
  if (!file) return send(response, 404, "text/plain", "没有这个文件");
  const type = TYPES[path.extname(file)] || "application/octet-stream";
  if (type === "text/html") return send(response, 200, type, fs.readFileSync(file, "utf8").replace("</body>", '<script type="module" src="/__live/client.js"></script></body>'));
  response.writeHead(200, { "content-type": TEXT.test(type) ? `${type}; charset=utf-8` : type, "cache-control": "no-store" });
  return fs.createReadStream(file).pipe(response);
}

function runtimeConfig(pathname) {
  const own = `window.__FRONT_RUNTIME_CONFIG__ = { ...(window.__FRONT_RUNTIME_CONFIG__ || {}), apiBase: window.location.origin, xApiKey: ${JSON.stringify(PLACEHOLDER_KEY)} };\n`;
  return pathname.includes(".local.") ? own : fs.readFileSync(path.join(WEB_ROOT, "runtime-config.js"), "utf8") + own;
}

const server = http.createServer((request, response) => {
  if (!isOwnRequest(request.headers, PORT)) return response.writeHead(403).end();
  const { pathname } = new URL(request.url, `http://127.0.0.1:${PORT}`);
  if (pathname.startsWith("/api/") || pathname === "/health") return proxy(request, response);
  if (/^\/runtime-config(\.local)?\.js$/.test(pathname)) return send(response, 200, "text/javascript", runtimeConfig(pathname));
  if (pathname === "/__live/client.js") return send(response, 200, "text/javascript", fs.readFileSync(path.join(WEB_ROOT, "scripts/live/client.js")));
  if (pathname === "/__live/events") {
    response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" }).flushHeaders();
    listeners.add(response);
    return response.on("close", () => listeners.delete(response));
  }
  return serveFile(response, pathname);
});
server.on("upgrade", proxySocket);

fs.mkdirSync(path.join(OUT, "css"));
const built = new Map();
await watchScripts(OUT, ({ out }, errors) => {
  const before = built.get(out);
  built.set(out, errors.length ? "broken" : "ok");
  if (errors.length) return broadcast("broken", { message: errors.map((error) => `${error.location?.file ?? ""}:${error.location?.line ?? ""} ${error.text}`).join("\n") });
  if (before === "broken") broadcast("fixed");
  return before && broadcast("script", { out });
});
const styles = watchStyles(OUT, PAGE_BUNDLES.map((page) => page.name));
const settling = new Map();
fs.watch(path.join(OUT, "css"), (_event, name) => {
  clearTimeout(settling.get(name));
  settling.set(name, setTimeout(() => broadcast("style", { name }), 80));
});

process.on("exit", () => {
  for (const child of styles) child.kill();
  fs.rmSync(OUT, { recursive: true, force: true });
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(0));
server.listen(PORT, "127.0.0.1", () => console.log(`[live] http://127.0.0.1:${PORT}  后端 ${API.origin}${KEY ? "" : "（没找到密钥）"}`));
