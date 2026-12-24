// 模型报错写进后端给的文件（pi-acp 自己会吞掉）；问成了就删掉。
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { reportModelErrors } from "../extension/errors.ts";

function fakePi() {
  const handlers: Record<string, (event: any) => unknown> = {};
  return { on: (name: string, handler: (event: any) => unknown) => { handlers[name] = handler; }, handlers };
}

test("the last model error is written down and cleared once an answer comes through", () => {
  const dir = mkdtempSync(join(tmpdir(), "pi-errors-"));
  const file = join(dir, "error.json");
  const pi = fakePi();
  reportModelErrors(pi, file);
  const end = (message: any) => pi.handlers.message_end({ type: "message_end", message });
  end({ role: "user" });
  assert.equal(existsSync(file), false);
  end({ role: "assistant", stopReason: "error", errorMessage: "401 bad key" });
  assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), { message: "401 bad key" });
  if (process.platform !== "win32") assert.equal(statSync(file).mode & 0o777, 0o600);
  end({ role: "assistant", stopReason: "stop" });
  assert.equal(existsSync(file), false);
  rmSync(dir, { recursive: true });
  // 目录没了也不能把 pi 弄倒
  end({ role: "assistant", stopReason: "error", errorMessage: "x" });
});

test("nothing is registered without a file", () => {
  const pi = fakePi();
  reportModelErrors(pi, undefined);
  assert.deepEqual(Object.keys(pi.handlers), []);
});
