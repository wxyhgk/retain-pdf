import { jsxs as f, jsx as i } from "react/jsx-runtime";
import { useEffect as m } from "react";
function y({
  id: o,
  open: r,
  ariaLabel: d,
  className: c = "",
  onClose: t,
  toolbar: a,
  children: u
}) {
  return m(() => {
    if (!r) return;
    const l = (n) => {
      var s;
      if (n.key !== "Escape") return;
      const e = n.target;
      (s = e == null ? void 0 : e.closest) != null && s.call(e, "textarea, input, select, [contenteditable='true']") || (n.preventDefault(), t());
    };
    return window.addEventListener("keydown", l), () => window.removeEventListener("keydown", l);
  }, [r, t]), r ? /* @__PURE__ */ f(
    "aside",
    {
      id: o,
      className: `reader-notes-panel reader-notes-panel--workspace${a ? " has-panel-toolbar" : ""} ${c}`.trim(),
      "aria-label": d,
      role: "dialog",
      "aria-modal": "false",
      children: [
        a ? /* @__PURE__ */ i("div", { className: "reader-notes-panel-toolbar", children: a }) : null,
        /* @__PURE__ */ i("div", { className: "reader-notes-panel-body", children: u })
      ]
    }
  ) : null;
}
export {
  y as R
};
//# sourceMappingURL=ReaderPanelShell-BtjqCMQJ.js.map
