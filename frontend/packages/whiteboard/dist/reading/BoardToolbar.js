import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 白板底下那条：工具、三种颜色、撤销和看全部。栏窄时一组一组往下折。
import { memo } from "react";
import { ArrowIcon, BAR_ICON, CropIcon, DownloadIcon, EllipseIcon, EraserIcon, FitIcon, FormulaIcon, InkIcon, PanIcon, RectIcon, RedoIcon, SelectIcon, TextIcon, UndoIcon, } from "@retainpdf/icons";
import { IconButton } from "@retainpdf/ui";
import { INKS } from "./elements.js";
const TOOLS = [
    { tool: "selection", label: "选择（V）", Icon: SelectIcon },
    { tool: "hand", label: "移动画布（H，或按住空格拖）", Icon: PanIcon },
    { tool: "freedraw", label: "笔（P）", Icon: InkIcon },
    { tool: "rectangle", label: "方框（R）", Icon: RectIcon },
    { tool: "ellipse", label: "圆（O）", Icon: EllipseIcon },
    { tool: "arrow", label: "箭头（A）", Icon: ArrowIcon },
    { tool: "text", label: "文字（T）", Icon: TextIcon },
    { tool: "eraser", label: "橡皮（E）", Icon: EraserIcon },
];
function Group({ label, children }) {
    return _jsx("div", { className: "rb-tools-group", role: "group", "aria-label": label, children: children });
}
export const BoardToolbar = memo(function BoardToolbar({ tool, ink, canUndo, canRedo, empty, crop, onTool, onInk, onFormula, onUndo, onRedo, onFit, onExport }) {
    return (_jsxs("div", { className: "rb-tools", role: "toolbar", "aria-label": "\u767D\u677F\u5DE5\u5177", children: [_jsxs(Group, { label: "\u5DE5\u5177", children: [TOOLS.map(({ tool: name, label, Icon }) => (_jsx(IconButton, { label: label, "aria-pressed": tool === name, onClick: () => onTool(name), children: _jsx(Icon, { ...BAR_ICON, "aria-hidden": true }) }, name))), _jsx(IconButton, { label: "\u516C\u5F0F", onClick: onFormula, children: _jsx(FormulaIcon, { ...BAR_ICON, "aria-hidden": true }) }), crop ? _jsx(IconButton, { label: crop.why ? `从书上截一块（${crop.why}）` : "从书上截一块", disabled: Boolean(crop.why), onClick: crop.onCrop, children: _jsx(CropIcon, { ...BAR_ICON, "aria-hidden": true }) }) : null] }), _jsx(Group, { label: "\u989C\u8272", children: INKS.map(({ color, label }) => (_jsx(IconButton, { className: "rb-ink", label: `${label}色`, "aria-pressed": ink === color, onClick: () => onInk(color), children: _jsx("span", { style: { background: color } }) }, color))) }), _jsxs(Group, { label: "\u6574\u5F20\u677F", children: [_jsx(IconButton, { label: canUndo ? "撤销" : "撤销（没有可撤的）", disabled: !canUndo, onClick: onUndo, children: _jsx(UndoIcon, { ...BAR_ICON, "aria-hidden": true }) }), _jsx(IconButton, { label: canRedo ? "重做" : "重做（没有可重做的）", disabled: !canRedo, onClick: onRedo, children: _jsx(RedoIcon, { ...BAR_ICON, "aria-hidden": true }) }), _jsx(IconButton, { label: empty ? "看全部（板上还没有东西）" : "看全部", disabled: empty, onClick: onFit, children: _jsx(FitIcon, { ...BAR_ICON, "aria-hidden": true }) }), _jsx(IconButton, { label: empty ? "存成图片（板上还没有东西）" : "存成图片（PNG）", disabled: empty, onClick: onExport, children: _jsx(DownloadIcon, { ...BAR_ICON, "aria-hidden": true }) })] })] }));
});
