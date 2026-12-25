import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "@retainpdf/ui";
import { FormulaEditor } from "../formula/FormulaEditor.js";
export function FormulaPopup({ value, error, left, top, onChange, onDone }) {
    return (_jsxs("div", { className: "rb-formula", role: "dialog", "aria-label": "\u516C\u5F0F", style: { left, top }, children: [_jsx(FormulaEditor, { value: value, autoFocus: true, onChange: onChange, onDone: onDone }), _jsxs("div", { className: "rb-formula-foot", children: [_jsx("span", { role: error ? "alert" : undefined, children: error }), _jsx(Button, { variant: "secondary", size: "sm", title: "\u2318/Ctrl + \u56DE\u8F66", onClick: onDone, children: "\u597D" })] })] }));
}
