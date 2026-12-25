import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "@retainpdf/ui";
export function BoardNotice({ children, actions, alert = false }) {
    return (_jsxs("div", { className: "rb-notice", role: alert ? "alert" : "status", children: [_jsx("span", { children: children }), actions.map(({ label, onSelect }) => _jsx(Button, { variant: "ghost", size: "sm", onClick: onSelect, children: label }, label))] }));
}
