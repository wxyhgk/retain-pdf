/** 默认接 OpenCode（2026-12-02，用户：「最好我们直接默认接入 opencode，因为这个有免费额度」）：推荐的先选；没装能代装；一个能用的都没有时自动装。 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { pickAgent } from "../../../packages/ask/src/window/window-memory.ts";
import { autoInstallTarget, keepOrPick } from "../../../packages/ask/src/window/use-agents.ts";
import { bindAskPort } from "../../../packages/reader/src/ask/ask-context.ts";
import { RECOMMENDED_AGENT_ID, installAgent, toReaderAgents } from "../../src/features/reader/domain/ask-port.ts";

const agents = [
  { id: "retainpdf", available: true },
  { id: "claude-code", available: true },
  { id: "opencode", available: true, recommended: true },
];

test("默认挑哪个：上次用的还能用就它；没记过先挑推荐的；推荐的没装就第一个能用的", () => {
  assert.equal(pickAgent(agents, "claude-code"), "claude-code");
  assert.equal(pickAgent(agents, undefined), "opencode");
  assert.equal(pickAgent(agents, "gone"), "opencode");
  assert.equal(pickAgent(agents.map((agent) => (agent.recommended ? { ...agent, available: false } : agent)), undefined), "retainpdf");
  assert.equal(keepOrPick(agents, "claude-code", undefined), "claude-code", "换了列表、原来的还能用就不动");
  assert.equal(keepOrPick(agents, "", undefined), "opencode", "装好以后原来没得选：挑刚装好的推荐的");
});

test("自动装：一个能用的都没有、推荐的能代装（或后端已经在装）才装；有能用的就让用户自己点", () => {
  const none = [{ id: "retainpdf", available: false }, { id: "opencode", available: false, recommended: true, installable: true }];
  assert.equal(autoInstallTarget(none)?.id, "opencode");
  assert.equal(autoInstallTarget([none[0], { ...none[1], installable: false, installing: true }])?.id, "opencode", "桌面版启动时后端已经在装：接着等");
  assert.equal(autoInstallTarget([none[0], { ...none[1], installable: false }]), null, "不能代装的不自动");
  assert.equal(autoInstallTarget([{ id: "claude-code", available: true }, none[1]]), null);
});

test("后端列表 → 提问窗：OpenCode 标推荐和「免费模型」；install_status 变成能代装 / 正在装 / 没装上的原因", () => {
  const rows = [
    { id: "opencode", name: "OpenCode", kind: "local", available: false, reason: "没装", install_status: { state: "missing", installable: true } },
    { id: "goose", name: "goose", kind: "local", available: false, install_status: { state: "missing", installable: false } },
    { id: "pi-acp", name: "pi", kind: "local", available: false, install_status: { state: "installing", installable: true } },
    { id: "cursor", name: "Cursor", kind: "local", available: false, install_status: { state: "failed", installable: true, error: "sha256 不对" } },
    { id: "codex", name: "Codex", kind: "local", available: true, install_status: { state: "installed", installable: true } },
  ];
  const [open, goose, pi, cursor, codex] = toReaderAgents(rows, "");
  assert.equal(RECOMMENDED_AGENT_ID, "opencode");
  assert.deepEqual([open.recommended, open.tag, open.installable], [true, "免费模型", true]);
  assert.equal(goose.installable, undefined);
  assert.deepEqual([pi.installing, pi.installable], [true, true]);
  assert.equal(cursor.installError, "sha256 不对");
  assert.deepEqual([codex.installable, codex.recommended, "installing" in codex], [undefined, undefined, false], "装好的、不推荐的不多带字段");
});

test("代装：叫后端开始装，轮询到装好回新列表；失败报后端给的原因；超时也报", async () => {
  const started = [];
  const states = [{ installing: true }, { installing: true }, { available: true }];
  const list = async () => [{ id: "opencode", available: false, ...states.shift() }];
  const result = await installAgent("opencode", { start: async (id) => started.push(id), list, wait: async () => {} });
  assert.deepEqual(started, ["opencode"]);
  assert.equal(result[0].available, true);
  await assert.rejects(
    installAgent("opencode", { start: async () => {}, list: async () => [{ id: "opencode", available: false, installError: "下载断了" }], wait: async () => {} }),
    /下载断了/,
  );
  await assert.rejects(
    installAgent("opencode", { start: async () => {}, list: async () => [{ id: "opencode", available: false, installing: true }], wait: async () => {}, limitMs: -1 }),
    /10 分钟/,
  );
});

test("接线：阅读页端口把代装交给提问窗；窗口用 use-agents 列、挑、装；ACP 弹窗第一页有推荐的「装上」", async () => {
  const seen = [];
  const port = bindAskPort({ listAgents: async () => [], openSession: async () => ({}), installAgent: async (id) => { seen.push(id); return []; } }, "job-1");
  await port.installAgent("opencode");
  assert.deepEqual(seen, ["opencode"]);
  assert.equal("installAgent" in bindAskPort({ listAgents: async () => [], openSession: async () => ({}) }, "job-1"), false, "宿主不给就没有");
  const window = readFileSync(new URL("../../../packages/ask/src/window/AskWindow.tsx", import.meta.url), "utf8");
  assert.match(window, /const \{ agents, agentId, setAgentId, loadError, installing, install \} = useAskAgents\(port\);/);
  assert.match(window, /\{installing \? <InstallNote installing=\{installing\}/);
  const dialog = readFileSync(new URL("../../../packages/ask/src/window/answerer-dialog.tsx", import.meta.url), "utf8");
  assert.match(dialog, /<RecommendedInstall agents=\{missing\} install=\{who\.install\} installingId=\{who\.installingId\} \/>/);
  const real = readFileSync(new URL("../../src/features/reader/domain/ask-port.ts", import.meta.url), "utf8");
  assert.match(real, /installAgent: \(agentId\) => installAgent\(agentId, \{ start: \(id\) => installAiAgent\(API_PREFIX, id\)/);
});
