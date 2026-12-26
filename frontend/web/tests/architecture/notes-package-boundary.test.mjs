/** 笔记包（frontend/packages/notes，@retainpdf/notes）的边界：能单独拿出去改、不拖慢阅读页，靠的是这几条。
 *
 * 1. 不认识宿主：不引阅读器、web、API、提问窗，相对路径不出 src/。
 * 2. 宿主只从出口 `@retainpdf/notes` 引；Milkdown、ProseMirror 只在这个包里用。
 * 3. 编辑器按需下载：出口和 react/ 只能用 import() 碰 editor/ 和 view/，显示那边不带上 ProseMirror。
 * 4. 每个文件不超过 380 行；搬来的文件开头写着出处。
 * 说明见 frontend/packages/notes/README.md。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const FRONTEND = fileURLToPath(new URL("../../../", import.meta.url));
const NOTES = join(FRONTEND, "packages/notes");
const SRC = join(NOTES, "src");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : /\.tsx?$/.test(name) ? [full] : [];
  });
}

/** import / export from / import() 的目标；typeOnly 是 import type，lazy 是 import()。 */
function specifiers(file) {
  const source = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  return [
    ...[...source.matchAll(/^\s*(?:import|export)\s+(type\s+)?[^;'"]*?\bfrom\s+["']([^"']+)["']/gm)].map((match) => ({ spec: match[2], typeOnly: Boolean(match[1]) })),
    ...[...source.matchAll(/^\s*import\s+["']([^"']+)["']/gm)].map((match) => ({ spec: match[1] })),
    ...[...source.matchAll(/(typeof\s+)?import\(\s*["']([^"']+)["']\s*\)/g)].map((match) => ({ spec: match[2], typeOnly: Boolean(match[1]), lazy: true })),
  ];
}

const name = (file) => relative(FRONTEND, file);
const target = (file, spec) => resolve(dirname(file), spec).replace(/\.js$/, "");

test("笔记包不认识宿主：不引阅读器、web、API、提问窗，相对路径不出 src/", () => {
  const bad = walk(SRC).flatMap((file) => specifiers(file)
    .filter(({ spec }) => (spec.startsWith(".") ? !target(file, spec).startsWith(SRC) : /^@retainpdf\/(?!ui$)|^@\//.test(spec)))
    .map(({ spec }) => `${name(file)} → ${spec}`));
  assert.deepEqual(bad, []);
});

test("宿主只从出口引笔记包；Milkdown、ProseMirror 只在笔记包里用", () => {
  const hosts = ["packages/reader/src", "packages/ask/src", "packages/quiz/src", "web/src"].flatMap((dir) => walk(join(FRONTEND, dir)));
  const bad = hosts.flatMap((file) => specifiers(file)
    .filter(({ spec }) => (spec.startsWith("@retainpdf/notes") && spec !== "@retainpdf/notes") || spec.includes("packages/notes/") || /^(@milkdown\/|prosemirror-)/.test(spec))
    .map(({ spec }) => `${name(file)} → ${spec}`));
  assert.deepEqual(bad, []);
});

/** 从这几个文件出发，不算 import() 和 import type，能走到的所有文件和外面的包。 */
function reached(entries) {
  const files = new Set();
  const packages = new Set();
  const queue = [...entries];
  while (queue.length) {
    const file = queue.pop();
    if (files.has(file)) continue;
    files.add(file);
    for (const { spec, typeOnly, lazy } of specifiers(file)) {
      if (typeOnly || lazy) continue;
      if (!spec.startsWith(".")) packages.add(spec);
      else queue.push([".ts", ".tsx"].map((end) => target(file, spec) + end).find((path) => statSync(path, { throwIfNoEntry: false })));
    }
  }
  return { files: [...files].map((file) => relative(SRC, file)).sort(), packages: [...packages].sort() };
}

test("打开阅读页不下编辑器：出口直接引的只有 React 那几个小文件；显示那一块不带 ProseMirror", () => {
  const entry = reached([join(SRC, "index.ts")]);
  assert.deepEqual(entry.files.filter((file) => file !== "index.ts" && !file.startsWith("react/")), [], "editor/、view/ 只能 import()");
  assert.deepEqual(entry.packages, ["@retainpdf/ui", "react"]);
  const view = reached([join(SRC, "view/render-note.ts")]);
  assert.deepEqual(view.packages.filter((spec) => /milkdown|prosemirror/.test(spec)), []);
});

test("每个文件不超过 380 行；搬来的开头写着出处，许可证声明跟着包走", () => {
  const files = walk(SRC);
  assert.deepEqual(files.filter((file) => readFileSync(file, "utf8").split("\n").length > 381).map(name), []);
  const unsigned = files.filter((file) => /milkdown\/|kit\/|math\//.test(relative(SRC, file)))
    .filter((file) => !/^\/\/ 来自 RetainNote/.test(readFileSync(file, "utf8")) && !/这里|自己写/.test(readFileSync(file, "utf8").slice(0, 600))).map(name);
  assert.deepEqual(unsigned, []);
  const licenses = readFileSync(join(NOTES, "THIRD_PARTY_LICENSES.txt"), "utf8");
  for (const word of ["RetainNote", "Milkdown", "ArcMD"]) assert.match(licenses, new RegExp(`^${word}`, "m"));
});
