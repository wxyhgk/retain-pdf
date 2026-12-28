import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { removeDanglingSymlinks } from "./runtime-prune.mjs";

function makeFile(root, relativePath) {
  const target = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, "fixture", "utf8");
}

function withTempRuntime(run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "retainpdf-runtime-prune-"));
  try {
    run(root);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test("mac signing signs every file with hardened runtime and the shared entitlements; notarizes only with all three keys", async () => {
  const { signOptions, notarizeOptions, ENTITLEMENTS } = await import("./sign-mac.mjs");
  assert.equal(fs.existsSync(ENTITLEMENTS), true);
  const options = signOptions({ app: "/tmp/RetainPDF.app", identity: "Developer ID Application: X (TEAM)", keychain: "/tmp/k" });
  assert.equal(options.platform, "darwin");
  assert.equal(options.type, "distribution");
  assert.deepEqual(options.optionsForFile("/tmp/RetainPDF.app/Contents/Resources/backend/bin/rust_api"), { hardenedRuntime: true, entitlements: ENTITLEMENTS });
  assert.equal(notarizeOptions("/tmp/RetainPDF.app", {}), null);
  assert.equal(notarizeOptions("/tmp/RetainPDF.app", { APPLE_API_KEY: "/k.p8", APPLE_API_KEY_ID: "id" }), null);
  assert.deepEqual(
    notarizeOptions("/tmp/RetainPDF.app", { APPLE_API_KEY: "/k.p8", APPLE_API_KEY_ID: "id", APPLE_API_ISSUER: "iss" }),
    { appPath: "/tmp/RetainPDF.app", appleApiKey: "/k.p8", appleApiKeyId: "id", appleApiIssuer: "iss" },
  );
});

test("dangling symlinks are removed, live ones kept", () => {
  withTempRuntime((root) => {
    makeFile(root, "node_modules/mathjax/js/index.js");
    fs.mkdirSync(path.join(root, "node_modules/.bin"), { recursive: true });
    fs.symlinkSync("../mathjax/js/index.js", path.join(root, "node_modules/.bin/live"));
    fs.symlinkSync("../mathjax/components/gone.js", path.join(root, "node_modules/.bin/sre"));
    removeDanglingSymlinks(root);
    assert.equal(fs.existsSync(path.join(root, "node_modules/.bin/live")), true);
    assert.throws(() => fs.lstatSync(path.join(root, "node_modules/.bin/sre")));
  });
});

test("mac signing only signs Mach-O files (and bundle directories), skips plain resources", async () => {
  const { isMachO, skipNonMachO, signOptions } = await import("./sign-mac.mjs");
  withTempRuntime((root) => {
    const write = (name, bytes) => {
      const file = path.join(root, name);
      fs.writeFileSync(file, Buffer.from(bytes));
      return file;
    };
    const thin = write("rust_api", [0xcf, 0xfa, 0xed, 0xfe, 0, 0, 0, 0]); // 64 位小端
    const fat = write("universal", [0xca, 0xfe, 0xba, 0xbe, 0, 0, 0, 2]); // 多架构
    const png = write("icon.png", [0x89, 0x50, 0x4e, 0x47, 0, 0]);
    const tiny = write("empty.bin", [0xcf]);
    const bundle = path.join(root, "Some.framework");
    fs.mkdirSync(bundle);
    assert.equal(isMachO(thin), true);
    assert.equal(isMachO(fat), true);
    assert.equal(isMachO(png), false);
    assert.equal(isMachO(tiny), false);
    assert.equal(skipNonMachO(thin), false);
    assert.equal(skipNonMachO(png), true);
    assert.equal(skipNonMachO(bundle), false, ".framework / .app 目录照常签");
    assert.equal(signOptions({ app: "/x.app", identity: "i", keychain: "k" }).ignore, skipNonMachO);
  });
});
