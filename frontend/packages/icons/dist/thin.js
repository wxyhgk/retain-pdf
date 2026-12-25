import { jsx as _jsx } from "react/jsx-runtime";
// 所有图标共用的一层：lucide 的细线图标，线宽默认 1.75（尺寸档里也写着）。给了 filled 的是实心，表示「加过了」。
import { forwardRef } from "react";
export function thin(Drawing, filled = false) {
    return forwardRef(function ThinIcon(props, ref) {
        return _jsx(Drawing, { ref: ref, strokeWidth: 1.75, fill: filled ? "currentColor" : "none", ...props });
    });
}
