var g = Object.defineProperty;
var v = (e, t, n) => t in e ? g(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var A = (e, t, n) => v(e, typeof t != "symbol" ? t + "" : t, n);
import { currentAnswerer as O, applyDesiredConfig as T } from "@retainpdf/ask";
const U = 18e4;
class s extends Error {
  constructor(n, r) {
    super(r);
    A(this, "kind");
    this.name = "AskOnceError", this.kind = n;
  }
}
function L(e) {
  const t = e.options.find((n) => n.kind === "reject_once") ?? e.options.find((n) => n.kind === "reject_always");
  return { outcome: t ? { outcome: "selected", optionId: t.optionId } : { outcome: "cancelled" } };
}
function $(e) {
  return (e instanceof Error ? e.message : `${e ?? ""}`).trim() || "没说原因";
}
function M(e) {
  var r;
  const t = e == null ? void 0 : e.find((d) => d.category === "model"), n = `${(t == null ? void 0 : t.currentValue) ?? ""}`;
  return ((r = t == null ? void 0 : t.options.find((d) => d.value === n)) == null ? void 0 : r.name) || n;
}
async function D({ port: e, jobId: t, prompt: n, signal: r, timeoutMs: d = U }) {
  let i = null, a = null, u = () => {
  };
  const y = new Promise((m, c) => {
    u = (f) => {
      a || (a = f, i == null || i.cancel(), c(f));
    };
  });
  y.catch(() => {
  });
  const w = () => u(new s("cancelled", "已取消"));
  r != null && r.aborted ? w() : r == null || r.addEventListener("abort", w, { once: !0 });
  const _ = Math.max(1, Math.round(d / 6e4)), b = setTimeout(() => u(new s("timeout", `等了 ${_} 分钟还没答完，先停了；可以再试一次，或在提问窗里换个模型`)), d), k = (async () => {
    var x;
    if (a) throw a;
    const m = await e.listAgents().catch((o) => {
      throw new s("unavailable", `连不上 AI：${$(o)}`);
    });
    if (a) throw a;
    const c = O(m);
    if (!c) {
      const o = (x = m.find((I) => I.reason)) == null ? void 0 : x.reason;
      throw new s("unavailable", `还没有能用的 AI${o ? `（${o}）` : ""}，打开提问窗选一个`);
    }
    let f = "", h = !1;
    const l = await e.openSession({ agentId: c.agent.id, jobId: t, config: c.config }, {
      onUpdate: (o) => {
        o.sessionUpdate === "agent_message_chunk" && o.content.type === "text" ? (f += `${h && f ? `

` : ""}${o.content.text}`, h = !1) : o.sessionUpdate === "tool_call" && (h = !0);
      },
      onPermission: async (o) => L(o)
    }).catch((o) => {
      throw new s("unavailable", `连不上 ${c.agent.name}：${$(o)}`);
    });
    if (a)
      throw l.close(), a;
    i = l;
    const E = await T(l, c.config);
    if (a) throw a;
    const p = await l.prompt([{ type: "text", text: n }]).catch((o) => {
      throw new s("failed", `${c.agent.name} 出错了：${$(o)}`);
    });
    if (p.stopReason === "cancelled") throw new s("cancelled", "已取消");
    if (p.stopReason === "refusal") throw new s("failed", `${c.agent.name} 不肯答这个`);
    if (p.stopReason !== "end_turn") throw new s("failed", "没答完就断了（太长），换一小段再试");
    if (!f.trim()) throw new s("failed", `${c.agent.name} 什么也没说，再试一次`);
    return { text: f.trim(), agentId: c.agent.id, model: M(E) };
  })();
  k.catch(() => {
  });
  try {
    return await Promise.race([k, y]);
  } finally {
    clearTimeout(b), r == null || r.removeEventListener("abort", w), i == null || i.close();
  }
}
export {
  s as A,
  D as a
};
//# sourceMappingURL=ask-once-DnzRL3ZZ.js.map
