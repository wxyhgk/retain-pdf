import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 过程收成一行（2026-12-26）：在想、在翻书的时候照样摊开看得见；正文一写起来就收成「想了 12 秒，翻书 5 次」，点开看全部。
// 哪些算过程见 process-parts.ts。只有一步的本来就是一行，不另外收。
import { createContext, useContext, useMemo, useState, useSyncExternalStore } from "react";
import { useAuiState } from "@assistant-ui/react";
import { CaretRightIcon, SMALL_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";
import { PermissionContext } from "./permission-context.js";
import { ASIDE_LIMIT, answerLength, isWork, processParts, processSummary } from "./process-parts.js";
/** 摊开收起来的过程时，工具一行一个，不再套一层「×5」。 */
export const ProcessFlatContext = createContext(false);
const useParts = () => useAuiState((state) => state.message.parts);
const useRunning = () => useAuiState((state) => state.message.status?.type === "running");
/** 在原来的分组外面套一层 group-process。 */
export function useProcessGroupBy(base) {
    const parts = useParts();
    const running = useRunning();
    return useMemo(() => {
        const inside = processParts(parts, running);
        return (part, ...rest) => {
            const path = base(part, ...rest) ?? [];
            return inside.has(part) ? ["group-process", ...path] : path;
        };
    }, [base, parts, running]);
}
export function ProcessGroup({ indices, children }) {
    const parts = useParts();
    const running = useRunning();
    const store = useContext(PermissionContext);
    useSyncExternalStore(store?.subscribe ?? (() => () => { }), store?.snapshot ?? (() => 0));
    const [picked, setPicked] = useState(null);
    const mine = indices.flatMap((index) => parts[index] ?? []);
    const several = mine.filter(isWork).length > 1;
    const answered = !running || answerLength(parts) > ASIDE_LIMIT;
    // 等用户点头的在里面：不藏。
    const asks = mine.some((part) => store?.get(part.toolCallId ?? ""));
    const folds = several && answered && !asks;
    const open = !folds || (picked ?? false);
    return (_jsxs("div", { className: "ask-process", children: [folds ? (_jsxs(Button, { className: "ask-process-line", "aria-expanded": open, onClick: () => setPicked(!open), children: [processSummary(mine), _jsx(CaretRightIcon, { ...SMALL_ICON, className: "ask-process-caret", "aria-hidden": true })] })) : null, _jsx("div", { className: "ask-process-body", "data-open": open ? "1" : "0", inert: !open, children: _jsx("div", { children: _jsx(ProcessFlatContext.Provider, { value: folds, children: children }) }) })] }));
}
