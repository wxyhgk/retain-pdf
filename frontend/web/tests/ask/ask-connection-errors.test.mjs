/** 提问窗连不上、断线时给用户看什么（2026-12-24）：agent 退出时后端的桥把原因写在 WebSocket 关闭原因里，ACP 的库收到后丢了，
 *  以前只看得到 "ACP connection closed"。这里用假 WebSocket 走真的 openAcpWebSocketSession。 */
import test from "node:test";
import assert from "node:assert/strict";

import { openAcpWebSocketSession } from "../../../packages/ask/src/acp/socket.ts";
import { ASK_CONNECTION_CLOSED, describeAcpError } from "../../../packages/ask/src/acp/errors.ts";
import { PermissionStore, createAcpChatAdapter } from "../../../packages/ask/src/acp/adapter.ts";

/** answer(消息, socket)：返回对象是结果；返回 { error } 是报错；不返回就不答。 */
function fakeWebSocket(answer) {
  const sockets = [];
  class FakeWebSocket extends EventTarget {
    readyState = 0;
    constructor(url, protocols) {
      super();
      this.url = url;
      this.protocols = protocols;
      sockets.push(this);
      queueMicrotask(() => { this.readyState = 1; this.dispatchEvent(new Event("open")); });
    }
    send(raw) {
      const message = JSON.parse(raw);
      const reply = answer(message, this);
      if (!reply || message.id === undefined) return;
      const body = reply.error ? { error: reply.error } : { result: reply };
      queueMicrotask(() => this.dispatchEvent(new MessageEvent("message", { data: JSON.stringify({ jsonrpc: "2.0", id: message.id, ...body }) })));
    }
    end(code, reason) {
      if (this.readyState === 3) return;
      this.readyState = 3;
      this.dispatchEvent(Object.assign(new Event("close"), { code, reason }));
    }
    close() { this.end(1005, ""); }
  }
  return { FakeWebSocket, sockets };
}

async function withSocket(answer, run) {
  const previous = globalThis.WebSocket;
  const { FakeWebSocket, sockets } = fakeWebSocket(answer);
  globalThis.WebSocket = FakeWebSocket;
  try {
    return await run(sockets);
  } finally {
    for (const socket of sockets) socket.close();
    globalThis.WebSocket = previous;
  }
}

const HANDLERS = { onUpdate: () => {}, onPermission: async () => ({ outcome: { outcome: "cancelled" } }) };
const ok = (message) => (message.method === "initialize" ? { protocolVersion: 1, agentCapabilities: {} } : message.method === "session/new" ? { sessionId: "s1" } : null);

test("agent 一起来就退了：写桥给的原因，密钥遮掉；子协议照旧给空数组", async () => {
  await withSocket((message, socket) => {
    if (message.method === "initialize") queueMicrotask(() => socket.end(1011, "agent 结束了（退出码 1）：bad key sk-abcdef1234567890"));
  }, async (sockets) => {
    await assert.rejects(openAcpWebSocketSession("ws://x", HANDLERS), (error) => {
      assert.equal(error.message, "agent 结束了（退出码 1）：bad key sk-***");
      return true;
    });
    assert.deepEqual(sockets[0].protocols, []);
  });
});

test("没给原因就断：列几种可能，带关闭码", async () => {
  await withSocket((message, socket) => { if (message.method === "initialize") queueMicrotask(() => socket.end(1006, "")); }, async () => {
    await assert.rejects(openAcpWebSocketSession("ws://x", HANDLERS), /没开、没装，或者设置不对（和 agent 的连接断了（1006））/);
  });
});

test("开会话被拒：写出 error.data 里的细节，连接关掉不留着", async () => {
  await withSocket((message) => (message.method === "session/new" ? { error: { code: -32603, message: "Internal error", data: { details: "config.toml 第 3 行写错了" } } } : ok(message)), async (sockets) => {
    await assert.rejects(openAcpWebSocketSession("ws://x", HANDLERS), /Internal error：config\.toml 第 3 行写错了/);
    assert.equal(sockets[0].readyState, 3);
  });
});

test("答到一半 agent 退了：回答的位置写原因，下一问重开会话", async () => {
  let prompts = 0;
  await withSocket((message, socket) => {
    if (message.method !== "session/prompt") return ok(message);
    prompts += 1;
    if (prompts > 1) return { stopReason: "end_turn" };
    queueMicrotask(() => socket.end(1011, "agent 结束了（退出码 137）"));
    return null;
  }, async (sockets) => {
    const { adapter } = createAcpChatAdapter({
      port: { openSession: (_options, handlers) => openAcpWebSocketSession("ws://x", handlers) },
      getAgentId: () => "claude-code", getContext: () => null, permissions: new PermissionStore(),
    });
    const ask = async (id) => {
      let last;
      for await (const step of adapter.run({ messages: [{ id, role: "user", content: [{ type: "text", text: "讲讲" }] }], abortSignal: new AbortController().signal })) last = step;
      return last;
    };
    const first = await ask("q1");
    assert.equal(first.status.reason, "error");
    assert.match(first.content.at(-1).text, /出错了：agent 结束了（退出码 137）/);
    const second = await ask("q1");
    assert.equal(second.status.type, "complete");
    assert.equal(sockets.length, 2, "断了的会话还在用");
  });
});

test("报错整理：细节已经在 message 里的不重复；浏览器的 error 事件写成连接断了；别的错误原样", () => {
  const same = Object.assign(new Error("缺少模型 x"), { code: 1, data: "缺少模型 x" });
  assert.equal(describeAcpError(same, null), same);
  const event = describeAcpError(new Event("error"), null);
  assert.deepEqual([event.name, event.message], [ASK_CONNECTION_CLOSED, "和 agent 的连接断了"]);
  const other = new Error("别的");
  assert.equal(describeAcpError(other, null), other);
});
