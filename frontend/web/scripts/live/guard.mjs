// 开发服务会替请求带上后端密钥，所以只认自己页面发来的：主机名是本机（防 DNS 重绑定），来源不是别的网站。
export function isOwnRequest(headers, port) {
  const hosts = [`127.0.0.1:${port}`, `localhost:${port}`];
  if (!hosts.includes(headers.host)) return false;
  if (headers.origin && !hosts.some((host) => headers.origin === `http://${host}`)) return false;
  return !["cross-site", "same-site"].includes(headers["sec-fetch-site"]) || headers["sec-fetch-mode"] === "navigate";
}

/** 页面里的密钥是占位的 live；WebSocket 只能把密钥放在查询串里，转给后端前换成真的。 */
export const PLACEHOLDER_KEY = "live";
export function withBackendKey(url, key) {
  const parsed = new URL(url, "http://x");
  for (const [name, value] of parsed.searchParams) if (/key/i.test(name) && value === PLACEHOLDER_KEY) parsed.searchParams.set(name, key);
  return parsed.pathname + parsed.search;
}
