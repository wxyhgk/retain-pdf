import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { probePythonRuntime } = require("./python-runtime.js");

// 启动检查跑的是程序包里的 Python：写了缓存就改了程序包，Mac 的签名会失效。
test("the startup probe never lets Python write bytecode into the app bundle", { skip: process.platform === "win32" }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "retainpdf-probe-"));
  try {
    const command = path.join(dir, "python3");
    fs.writeFileSync(command, "#!/bin/sh\necho \"nobytecode=$PYTHONDONTWRITEBYTECODE\"\n", { mode: 0o755 });
    const result = await probePythonRuntime({ command });
    assert.equal(result.ok, true);
    assert.equal(result.stdout, "nobytecode=1");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
