var de = Object.defineProperty;
var fe = (t, n, a) => n in t ? de(t, n, { enumerable: !0, configurable: !0, writable: !0, value: a }) : t[n] = a;
var ne = (t, n, a) => fe(t, typeof n != "symbol" ? n + "" : n, a);
import { jsx as F, jsxs as re } from "react/jsx-runtime";
import { useSyncExternalStore as me, useState as P, useRef as E, useCallback as I, useEffect as _ } from "react";
import { openBoard as he, createBoardSaver as we, storageProblem as ve, ReadingBoard as ye, BoardNotice as K, createIndexedDbBoardStore as pe, lessonPrompt as ge, parseLesson as be } from "@retainpdf/whiteboard/reading";
import { currentAnswerer as ke, applyDesiredConfig as Ee } from "@retainpdf/ask";
import { R as xe } from "./ReaderPanelShell-BtjqCMQJ.js";
import { u as oe, b as Re } from "./ReaderApp-27Jp6v4-.js";
const Le = 18e4;
class v extends Error {
  constructor(a, r) {
    super(r);
    ne(this, "kind");
    this.name = "AskOnceError", this.kind = a;
  }
}
function Se(t) {
  const n = t.options.find((a) => a.kind === "reject_once") ?? t.options.find((a) => a.kind === "reject_always");
  return { outcome: n ? { outcome: "selected", optionId: n.optionId } : { outcome: "cancelled" } };
}
function N(t) {
  return (t instanceof Error ? t.message : `${t ?? ""}`).trim() || "没说原因";
}
function $e(t) {
  var r;
  const n = t == null ? void 0 : t.find((f) => f.category === "model"), a = `${(n == null ? void 0 : n.currentValue) ?? ""}`;
  return ((r = n == null ? void 0 : n.options.find((f) => f.value === a)) == null ? void 0 : r.name) || a;
}
async function Pe({ port: t, jobId: n, prompt: a, signal: r, timeoutMs: f = Le }) {
  let m = null, i = null, R = () => {
  };
  const L = new Promise((g, u) => {
    R = (y) => {
      i || (i = y, m == null || m.cancel(), u(y));
    };
  });
  L.catch(() => {
  });
  const S = () => R(new v("cancelled", "已取消"));
  r != null && r.aborted ? S() : r == null || r.addEventListener("abort", S, { once: !0 });
  const A = Math.max(1, Math.round(f / 6e4)), T = setTimeout(() => R(new v("timeout", `等了 ${A} 分钟还没答完，先停了；可以再试一次，或在提问窗里换个模型`)), f), O = (async () => {
    var w;
    if (i) throw i;
    const g = await t.listAgents().catch((o) => {
      throw new v("unavailable", `连不上 AI：${N(o)}`);
    });
    if (i) throw i;
    const u = ke(g);
    if (!u) {
      const o = (w = g.find((p) => p.reason)) == null ? void 0 : w.reason;
      throw new v("unavailable", `还没有能用的 AI${o ? `（${o}）` : ""}，打开提问窗选一个`);
    }
    let y = "", x = !1;
    const b = await t.openSession({ agentId: u.agent.id, jobId: n, config: u.config }, {
      onUpdate: (o) => {
        o.sessionUpdate === "agent_message_chunk" && o.content.type === "text" ? (y += `${x && y ? `

` : ""}${o.content.text}`, x = !1) : o.sessionUpdate === "tool_call" && (x = !0);
      },
      onPermission: async (o) => Se(o)
    }).catch((o) => {
      throw new v("unavailable", `连不上 ${u.agent.name}：${N(o)}`);
    });
    if (i)
      throw b.close(), i;
    m = b;
    const D = await Ee(b, u.config);
    if (i) throw i;
    const h = await b.prompt([{ type: "text", text: a }]).catch((o) => {
      throw new v("failed", `${u.agent.name} 出错了：${N(o)}`);
    });
    if (h.stopReason === "cancelled") throw new v("cancelled", "已取消");
    if (h.stopReason === "refusal") throw new v("failed", `${u.agent.name} 不肯答这个`);
    if (h.stopReason !== "end_turn") throw new v("failed", "没答完就断了（太长），换一小段再试");
    if (!y.trim()) throw new v("failed", `${u.agent.name} 什么也没说，再试一次`);
    return { text: y.trim(), agentId: u.agent.id, model: $e(D) };
  })();
  O.catch(() => {
  });
  try {
    return await Promise.race([O, L]);
  } finally {
    clearTimeout(T), r == null || r.removeEventListener("abort", S), m == null || m.close();
  }
}
const Ie = () => document.documentElement.classList.contains("theme-dark") || document.documentElement.dataset.theme === "night";
function Ae(t) {
  const n = new MutationObserver(t);
  return n.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme"] }), () => n.disconnect();
}
function Oe() {
  return me(Ae, Ie, () => !1);
}
const V = pe();
function Ne(t) {
  const { resetKey: n } = oe();
  return /* @__PURE__ */ F(_e, { book: n, ...t }, n);
}
async function Ue(t) {
  const n = await new Promise((f, m) => {
    const i = new FileReader();
    i.onload = () => f(String(i.result)), i.onerror = () => m(i.error), i.readAsDataURL(t);
  }), { width: a, height: r } = await createImageBitmap(t);
  return { dataURL: n, w: a, h: r };
}
function Be(t, n) {
  const a = URL.createObjectURL(t), r = document.createElement("a");
  r.href = a, r.download = n, r.click(), setTimeout(() => URL.revokeObjectURL(a), 1e3);
}
const j = (t) => t instanceof Error ? t.message : String(t);
function _e({ book: t, open: n, onClose: a, inbox: r, askPort: f, crop: m, onUnsaved: i }) {
  const { jobId: R, title: L, regions: S, visibleMode: A, setWorkspace: T, goToPage: W, jumpToBlock: O } = oe(), [g, u] = P(null), [y, x] = P(""), [b, D] = P(""), [h, w] = P(null), o = E(null), p = E(null), d = E([]), U = E(null), B = E(null), q = E(i);
  q.current = i;
  const $ = I(async () => {
    x("");
    try {
      const { doc: e, revision: c, dirty: s } = await he(V, t);
      d.current = e.lessons, U.current = e, p.current = we({
        store: V,
        book: t,
        base: c,
        read: () => o.current ? { ...o.current.snapshot(), lessons: d.current } : { ...U.current, lessons: d.current },
        onProblem: (l) => {
          D(l), q.current(l);
        },
        onMerged: (l) => {
          d.current = l.lessons, o.current ? o.current.merge(l) : U.current = l;
        }
      }), s && p.current.changed(), u((l) => ({ serial: ((l == null ? void 0 : l.serial) ?? 0) + 1, doc: e }));
    } catch (e) {
      x(ve(e));
    }
  }, [t]);
  _(() => {
    if (n)
      return $(), () => {
        var e;
        (e = p.current) == null || e.flush(), u(null);
      };
  }, [n, $]), _(() => {
    if (!n) return;
    const e = () => {
      var s;
      return void ((s = p.current) == null ? void 0 : s.flush());
    }, c = () => {
      const s = p.current;
      s && (document.visibilityState === "hidden" ? e() : s.dirty || V.revision(t).then((l) => {
        l > s.revision && !s.dirty && $();
      }, () => {
      }));
    };
    return window.addEventListener("pagehide", e), document.addEventListener("visibilitychange", c), () => {
      window.removeEventListener("pagehide", e), document.removeEventListener("visibilitychange", c);
    };
  }, [n, t, $]), _(() => () => {
    var e;
    return (e = B.current) == null ? void 0 : e.abort();
  }, []);
  const M = (e) => {
    var c;
    return void ((c = o.current) == null ? void 0 : c.playLesson(e).catch((s) => w({ text: `没画出来：${j(s)}` })));
  }, Q = async (e, c) => {
    var X, Y, Z;
    const s = d.current.find((k) => k.text === e);
    if (s) {
      M(s);
      return;
    }
    if (!f) return;
    (X = B.current) == null || X.abort();
    const l = new AbortController();
    B.current = l, w({ text: "正在写讲解…", busy: () => l.abort() });
    try {
      const k = await Pe({ port: f, jobId: R, prompt: ge({ text: e, page: c.page, title: L }), signal: l.signal }), ee = be(k.text), te = { id: `lesson-${Date.now().toString(36)}`, title: ((Y = ee.title) == null ? void 0 : Y.trim()) || "讲解", text: e, source: c, script: ee };
      d.current = [...d.current, te], (Z = p.current) == null || Z.changed(), w(null), r.put({ kind: "lesson", lesson: te });
    } catch (k) {
      if (B.current !== l) return;
      w(k instanceof v && k.kind === "cancelled" ? null : { text: j(k), retry: () => void Q(e, c) });
    }
  }, C = async (e) => {
    const c = o.current;
    if (c)
      try {
        e.kind === "quote" ? c.insertQuote(e) : e.kind === "lesson" ? (d.current.some((s) => s.id === e.lesson.id) || (d.current = [...d.current, e.lesson]), M(e.lesson)) : e.kind === "teach" ? Q(e.text, e.source) : e.kind === "formula" && await c.insertFormula(e.tex, e.source).then(() => !0, () => !1) || c.insertImage({ ...await Ue(await e.picture()), source: e.source });
      } catch (s) {
        w({ text: `没放上去：${j(s)}`, retry: () => void C(e) });
      }
  }, z = E(C);
  z.current = C;
  const [G, H] = P(!1), ae = I(() => H(!0), []), ce = I((e) => {
    U.current = { ...e, lessons: d.current }, H(!1);
  }, []);
  _(() => {
    if (!G) return;
    let e = Promise.resolve();
    return r.take((c) => {
      e = e.then(() => z.current(c));
    });
  }, [G, r]);
  const se = (e) => {
    e.pane && A !== "compare" && A !== e.pane && T(e.pane), e.itemId && S.some((c) => c.itemId === e.itemId) ? O(e.itemId, e.pane, "白板") : W(e.page, e.pane, "白板"), Re() && a();
  }, J = async () => {
    try {
      Be(await o.current.exportPng(), `${L.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 白板.png`);
    } catch (e) {
      w({ text: `图片没存成：${j(e)}`, retry: () => void J() });
    }
  }, ie = I(() => {
    const e = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "f", metaKey: e, ctrlKey: !e, bubbles: !0, cancelable: !0 }));
  }, []), le = I(() => {
    var e;
    return (e = p.current) == null ? void 0 : e.changed();
  }, []), ue = Oe();
  return /* @__PURE__ */ F(xe, { id: "reader-whiteboard-panel", open: n, ariaLabel: "白板", className: "reader-whiteboard", onClose: a, children: g ? /* @__PURE__ */ F(
    ye,
    {
      handle: o,
      theme: ue ? "dark" : "light",
      initial: g.doc,
      onReady: ae,
      onLeave: ce,
      onOpenSource: se,
      onReplay: (e) => {
        const c = d.current.find((s) => s.id === e);
        c && M(c);
      },
      onFind: ie,
      onChange: le,
      onExport: () => void J(),
      crop: m,
      notice: b ? /* @__PURE__ */ re(K, { alert: !0, actions: [{ label: "再存一次", onSelect: () => {
        var e;
        return void ((e = p.current) == null ? void 0 : e.flush());
      } }], children: [
        "刚才画的没存上：",
        b
      ] }) : h ? /* @__PURE__ */ F(
        K,
        {
          alert: !h.busy,
          actions: h.busy ? [{ label: "取消", onSelect: h.busy }] : [
            ...h.retry ? [{ label: "重试", onSelect: () => {
              w(null), h.retry();
            } }] : [],
            { label: "收起", onSelect: () => w(null) }
          ],
          children: h.text
        }
      ) : null
    },
    g.serial
  ) : y ? /* @__PURE__ */ re(K, { alert: !0, actions: [{ label: "重试", onSelect: () => void $() }], children: [
    "白板没读出来：",
    y
  ] }) : null });
}
export {
  Ne as ReaderWhiteboardPanel
};
//# sourceMappingURL=ReaderWhiteboardPanel-CfAVYxFP.js.map
