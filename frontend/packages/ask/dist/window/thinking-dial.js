import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * 输入框那一行的思考按钮（2026-11-29 用户：「思考强度也单独搞一栏，点击后可以从下往上拉」「减少文字，多用动效」）。
 *
 * 按钮只有一个脑子图标和一排小格（几档就几格，开到哪档亮到哪格，颜色按档位位置 effortColor），不写字；档位名、说明在悬停里。
 * - 几档的：点开在按钮正上方弹出竖着的胶囊滑块（EffortSlider orientation="vertical"），从下往上拉越想越深，松手弹到最近一档；
 *   弹层从按钮那里长出来（transform-origin 在底下）。
 * - 只能开 / 关的（Qwen3、DeepSeek 这类）：点一下就换，不弹东西；换的时候图标弹一下、小格亮起来或灭掉。
 */
import { useRef } from "react";
import { DeepIcon, FastIcon, ITEM_ICON, SMALL_ICON, ThinkIcon } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";
import { EffortSlider } from "../ui/elements/effort-slider.js";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/shadcn/popover.js";
/** 按钮上的小格：第一档（关）不算一格，往上几档几格，开到的亮。 */
function Meter({ index, count }) {
    return (_jsx("span", { className: "ask-thinking-meter", "aria-hidden": true, children: Array.from({ length: Math.max(1, count - 1) }, (_, bar) => (_jsx("span", { "data-on": bar < index ? "true" : undefined, style: { "--bar": bar } }, bar))) }));
}
export function ThinkingButton({ thought, set, colorAt, nameOf }) {
    const popRef = useRef(null);
    const count = thought.options.length;
    const index = Math.max(0, thought.options.findIndex((choice) => choice.value === `${thought.currentValue}`));
    const current = thought.options[index];
    const name = current ? nameOf(current) : "";
    // 悬停写全：档位名、这一档的说明、这一项的说明（档位是猜的时候写「开关不一定起作用」）。
    const title = [`思考强度：${name}`, current?.description, thought.description].filter(Boolean).join("\n");
    const style = { "--ask-thinking-color": colorAt(index, count) };
    const on = index > 0;
    const face = (_jsxs(_Fragment, { children: [_jsx(ThinkIcon, { ...ITEM_ICON, className: "ask-thinking-icon", "aria-hidden": true }, `${thought.currentValue}`), _jsx(Meter, { index: index, count: count })] }));
    if (count === 2) {
        const [off, onChoice] = thought.options;
        return (_jsx(Button, { className: "ask-thinking", role: "switch", "aria-checked": on, "aria-label": `思考：${name}`, title: title, "data-on": on ? "true" : undefined, style: style, onClick: () => set(thought.id, on ? off.value : onChoice.value), children: face }));
    }
    return (_jsxs(Popover, { children: [_jsx(PopoverTrigger, { asChild: true, children: _jsx(Button, { className: "ask-thinking", "aria-label": `思考强度：${name}`, title: title, "data-on": on ? "true" : undefined, style: style, children: face }) }), _jsx(PopoverContent, { ref: popRef, side: "top", align: "center", sideOffset: 8, className: "ask-thinking-pop", onOpenAutoFocus: (event) => {
                    // 焦点给滑块，方向键（上下）马上能调。
                    event.preventDefault();
                    popRef.current?.querySelector("input")?.focus({ preventScroll: true });
                }, children: _jsx(EffortSlider, { orientation: "vertical", levels: thought.options.map((choice) => ({ id: choice.value, name: nameOf(choice), ...(choice.description ? { description: choice.description } : {}) })), value: `${thought.currentValue}`, onChange: (value) => set(thought.id, value), colorAt: colorAt, start: _jsx(FastIcon, { ...SMALL_ICON, "aria-label": "\u66F4\u5FEB" }), end: _jsx(DeepIcon, { ...SMALL_ICON, "aria-label": "\u60F3\u5F97\u66F4\u6DF1" }), "aria-label": thought.name || "思考强度" }) })] }));
}
