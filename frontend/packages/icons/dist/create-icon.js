import { jsx as _jsx } from "react/jsx-runtime";
// 所有图标共用的外框和几种笔画。24 的格子，线端切平、拐角是尖的。
import { forwardRef } from "react";
export const line = (d, width) => _jsx("path", { d: d, fill: "none", stroke: "currentColor", strokeWidth: width });
/** 框。 */
export const frame = (d) => line(d, 1.6);
/** 主角，粗的。 */
export const bold = (d, width = 2) => line(d, width);
/** 实心的；里面套的形状是挖空。 */
export const solid = (d) => _jsx("path", { d: d, fill: "currentColor", fillRule: "evenodd" });
export function icon(...parts) {
    return forwardRef(function RetainIcon({ size = 24, strokeWidth: _drawnIn, ...props }, ref) {
        return (_jsx("svg", { ref: ref, xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", ...props, children: parts.map((part, index) => _jsx("g", { children: part }, index)) }));
    });
}
