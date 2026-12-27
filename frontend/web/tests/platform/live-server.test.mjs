// `npm run live` 的两件要守住的事：别的网站借不到后端密钥；组件包用的是源码。
import test from "node:test";
import assert from "node:assert/strict";

import { isOwnRequest, withBackendKey } from "../../scripts/live/guard.mjs";
import { packageSource } from "../../scripts/live/bundler.mjs";

test("开发服务只认自己页面发来的请求", () => {
  const host = "127.0.0.1:40300";
  assert.equal(isOwnRequest({ host }, 40300), true);
  assert.equal(isOwnRequest({ host, origin: `http://${host}`, "sec-fetch-site": "same-origin" }, 40300), true);
  assert.equal(isOwnRequest({ host, "sec-fetch-site": "cross-site", "sec-fetch-mode": "navigate" }, 40300), true, "从别处点链接打开页面");
  assert.equal(isOwnRequest({ host, origin: "https://evil.example" }, 40300), false);
  assert.equal(isOwnRequest({ host, "sec-fetch-site": "cross-site", "sec-fetch-mode": "no-cors" }, 40300), false);
  assert.equal(isOwnRequest({ host: "evil.example:40300" }, 40300), false, "DNS 重绑定");
});

test("页面里是占位密钥，转给后端前才换成真的", () => {
  assert.equal(withBackendKey("/api/v1/x?api_key=live&a=1", "real"), "/api/v1/x?api_key=real&a=1");
  assert.equal(withBackendKey("/api/v1/x?q=live", "real"), "/api/v1/x?q=live");
});

test("组件包指到源码，指不到的交回正式解析", () => {
  assert.match(packageSource("@retainpdf/ui"), /packages\/ui\/src\/index\.ts$/);
  assert.match(packageSource("@retainpdf/ui/components/ui/button"), /packages\/ui\/src\/components\/ui\/button\.tsx$/);
  assert.match(packageSource("@retainpdf/reader/boot"), /packages\/reader\/src\/boot\.tsx$/);
  assert.equal(packageSource("@retainpdf/contracts/ai-agents"), null);
  assert.equal(packageSource("@retainpdf/ui/themes.css"), null);
});
