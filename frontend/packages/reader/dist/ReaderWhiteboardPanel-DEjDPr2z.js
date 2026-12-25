import { jsx as L, jsxs as H } from "react/jsx-runtime";
import { useSyncExternalStore as ce, useState as y, useRef as v, useCallback as b, useEffect as R } from "react";
import { openBoard as le, createBoardSaver as ue, storageProblem as de, ReadingBoard as me, BoardNotice as O, createIndexedDbBoardStore as fe, lessonPrompt as he, parseLesson as ve } from "@retainpdf/whiteboard/reading";
import { a as ge, A as ye } from "./ask-once-DnzRL3ZZ.js";
import { R as be } from "./ReaderPanelShell-BtjqCMQJ.js";
import { u as J, c as pe } from "./ReaderApp-DmTA8E4a.js";
const we = () => document.documentElement.classList.contains("theme-dark") || document.documentElement.dataset.theme === "night";
function ke(r) {
  const s = new MutationObserver(r);
  return s.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme"] }), () => s.disconnect();
}
function Re() {
  return ce(ke, we, () => !1);
}
const I = fe();
function je(r) {
  const { resetKey: s } = J();
  return /* @__PURE__ */ L(Ee, { book: s, ...r }, s);
}
async function Se(r) {
  const s = await new Promise((p, E) => {
    const c = new FileReader();
    c.onload = () => p(String(c.result)), c.onerror = () => E(c.error), c.readAsDataURL(r);
  }), { width: m, height: i } = await createImageBitmap(r);
  return { dataURL: s, w: m, h: i };
}
function Le(r, s) {
  const m = URL.createObjectURL(r), i = document.createElement("a");
  i.href = m, i.download = s, i.click(), setTimeout(() => URL.revokeObjectURL(m), 1e3);
}
const S = (r) => r instanceof Error ? r.message : String(r);
function Ee({ book: r, open: s, onClose: m, inbox: i, askPort: p, crop: E, onUnsaved: c }) {
  const { jobId: X, title: F, regions: Y, visibleMode: j, setWorkspace: Z, goToPage: _, jumpToBlock: ee } = J(), [x, A] = y(null), [U, D] = y(""), [$, te] = y(""), [f, l] = y(null), u = v(null), d = v(null), o = v([]), w = v(null), k = v(null), K = v(c);
  K.current = c;
  const g = b(async () => {
    D("");
    try {
      const { doc: e, revision: t, dirty: n } = await le(I, r);
      o.current = e.lessons, w.current = e, d.current = ue({
        store: I,
        book: r,
        base: t,
        read: () => u.current ? { ...u.current.snapshot(), lessons: o.current } : { ...w.current, lessons: o.current },
        onProblem: (a) => {
          te(a), K.current(a);
        },
        onMerged: (a) => {
          o.current = a.lessons, u.current ? u.current.merge(a) : w.current = a;
        }
      }), n && d.current.changed(), A((a) => ({ serial: ((a == null ? void 0 : a.serial) ?? 0) + 1, doc: e }));
    } catch (e) {
      D(de(e));
    }
  }, [r]);
  R(() => {
    if (s)
      return g(), () => {
        var e;
        (e = d.current) == null || e.flush(), A(null);
      };
  }, [s, g]), R(() => {
    if (!s) return;
    const e = () => {
      var n;
      return void ((n = d.current) == null ? void 0 : n.flush());
    }, t = () => {
      const n = d.current;
      n && (document.visibilityState === "hidden" ? e() : n.dirty || I.revision(r).then((a) => {
        a > n.revision && !n.dirty && g();
      }, () => {
      }));
    };
    return window.addEventListener("pagehide", e), document.addEventListener("visibilitychange", t), () => {
      window.removeEventListener("pagehide", e), document.removeEventListener("visibilitychange", t);
    };
  }, [s, r, g]), R(() => () => {
    var e;
    return (e = k.current) == null ? void 0 : e.abort();
  }, []);
  const P = (e) => {
    var t;
    return void ((t = u.current) == null ? void 0 : t.playLesson(e).catch((n) => l({ text: `没画出来：${S(n)}` })));
  }, M = async (e, t) => {
    var W, Q, V;
    const n = o.current.find((h) => h.text === e);
    if (n) {
      P(n);
      return;
    }
    if (!p) return;
    (W = k.current) == null || W.abort();
    const a = new AbortController();
    k.current = a, l({ text: "正在写讲解…", busy: () => a.abort() });
    try {
      const h = await ge({ port: p, jobId: X, prompt: he({ text: e, page: t.page, title: F }), signal: a.signal }), z = ve(h.text), G = { id: `lesson-${Date.now().toString(36)}`, title: ((Q = z.title) == null ? void 0 : Q.trim()) || "讲解", text: e, source: t, script: z };
      o.current = [...o.current, G], (V = d.current) == null || V.changed(), l(null), i.put({ kind: "lesson", lesson: G });
    } catch (h) {
      if (k.current !== a) return;
      l(h instanceof ye && h.kind === "cancelled" ? null : { text: S(h), retry: () => void M(e, t) });
    }
  }, B = async (e) => {
    const t = u.current;
    if (t)
      try {
        e.kind === "quote" ? t.insertQuote(e) : e.kind === "lesson" ? (o.current.some((n) => n.id === e.lesson.id) || (o.current = [...o.current, e.lesson]), P(e.lesson)) : e.kind === "teach" ? M(e.text, e.source) : e.kind === "formula" && await t.insertFormula(e.tex, e.source).then(() => !0, () => !1) || t.insertImage({ ...await Se(await e.picture()), source: e.source });
      } catch (n) {
        l({ text: `没放上去：${S(n)}`, retry: () => void B(e) });
      }
  }, C = v(B);
  C.current = B;
  const [N, T] = y(!1), ne = b(() => T(!0), []), re = b((e) => {
    w.current = { ...e, lessons: o.current }, T(!1);
  }, []);
  R(() => {
    if (!N) return;
    let e = Promise.resolve();
    return i.take((t) => {
      e = e.then(() => C.current(t));
    });
  }, [N, i]);
  const ae = (e) => {
    e.pane && j !== "compare" && j !== e.pane && Z(e.pane), e.itemId && Y.some((t) => t.itemId === e.itemId) ? ee(e.itemId, e.pane, "白板") : _(e.page, e.pane, "白板"), pe() && m();
  }, q = async () => {
    try {
      Le(await u.current.exportPng(), `${F.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 白板.png`);
    } catch (e) {
      l({ text: `图片没存成：${S(e)}`, retry: () => void q() });
    }
  }, se = b(() => {
    const e = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "f", metaKey: e, ctrlKey: !e, bubbles: !0, cancelable: !0 }));
  }, []), oe = b(() => {
    var e;
    return (e = d.current) == null ? void 0 : e.changed();
  }, []), ie = Re();
  return /* @__PURE__ */ L(be, { id: "reader-whiteboard-panel", open: s, ariaLabel: "白板", className: "reader-whiteboard", onClose: m, children: x ? /* @__PURE__ */ L(
    me,
    {
      handle: u,
      theme: ie ? "dark" : "light",
      initial: x.doc,
      onReady: ne,
      onLeave: re,
      onOpenSource: ae,
      onReplay: (e) => {
        const t = o.current.find((n) => n.id === e);
        t && P(t);
      },
      onFind: se,
      onChange: oe,
      onExport: () => void q(),
      crop: E,
      notice: $ ? /* @__PURE__ */ H(O, { alert: !0, actions: [{ label: "再存一次", onSelect: () => {
        var e;
        return void ((e = d.current) == null ? void 0 : e.flush());
      } }], children: [
        "刚才画的没存上：",
        $
      ] }) : f ? /* @__PURE__ */ L(
        O,
        {
          alert: !f.busy,
          actions: f.busy ? [{ label: "取消", onSelect: f.busy }] : [
            ...f.retry ? [{ label: "重试", onSelect: () => {
              l(null), f.retry();
            } }] : [],
            { label: "收起", onSelect: () => l(null) }
          ],
          children: f.text
        }
      ) : null
    },
    x.serial
  ) : U ? /* @__PURE__ */ H(O, { alert: !0, actions: [{ label: "重试", onSelect: () => void g() }], children: [
    "白板没读出来：",
    U
  ] }) : null });
}
export {
  je as ReaderWhiteboardPanel
};
//# sourceMappingURL=ReaderWhiteboardPanel-DEjDPr2z.js.map
