import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 回答里的出处角标（2026-11-30）：悬停浮卡写第几页第几句、那几句高亮的原文、整段译文、宿主画的缩略图；点了交给宿主跳到书页那一处。
// 查不到（found 是 false）的照普通字显示；宿主没给出处的只画号，不能点。
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { HoverCard } from "radix-ui";
import { Button } from "@retainpdf/ui";
import { citationLabel, clipAround, createCitationResolver } from "./answer-citations.js";
export const AskCitationContext = createContext(null);
/** AskWindow 里用：宿主给的出处配上一个查询缓存。 */
export function useCitationHost(citations) {
    return useMemo(() => (citations ? { ...citations, resolver: createCitationResolver(citations.resolve) } : null), [citations]);
}
function useCitation(host, ref) {
    const [state, setState] = useState({ citation: null, error: "" });
    useEffect(() => {
        if (!host)
            return;
        let alive = true;
        host.resolver.get(ref).then((citation) => { if (alive)
            setState({ citation, error: "" }); }, (error) => { if (alive)
            setState({ citation: null, error: error instanceof Error ? error.message : String(error) }); });
        return () => { alive = false; };
    }, [host, ref]);
    return state;
}
function Clip({ text, range, className, label }) {
    const { before, hit, after } = clipAround(text, range);
    return (_jsxs("p", { className: className, "aria-label": label, children: [before, hit ? _jsx("mark", { children: hit }) : null, after] }));
}
function Card({ citation, error, preview }) {
    if (!citation)
        return _jsx("p", { className: "ask-cite-wait", children: error ? `出处没查到：${error}` : "正在查这一处…" });
    return (_jsxs(_Fragment, { children: [_jsxs("div", { className: "ask-cite-head", children: [_jsx("span", { children: citation.page ? `第 ${citation.page} 页` : "书里" }), _jsx("span", { children: citationLabel(citation) })] }), preview ? _jsx("div", { className: "ask-cite-preview", children: preview }) : null, citation.sourceText && !preview ? _jsx(Clip, { className: "ask-cite-source", label: "\u539F\u6587", text: citation.sourceText, range: citation.sourceRange }) : null, citation.translatedText ? _jsx(Clip, { className: "ask-cite-translated", label: "\u8BD1\u6587", text: citation.translatedText, range: citation.translatedRange }) : null, _jsx("span", { className: "ask-cite-hint", children: "\u70B9\u89D2\u6807\u8DF3\u5230\u4E66\u9875\u4E0A\u8FD9\u4E00\u5904" })] }));
}
/** 一个出处角标。children 是号（1、2、3）。 */
export function AskCitationLink({ citeRef, children }) {
    const host = useContext(AskCitationContext);
    const { citation, error } = useCitation(host, citeRef);
    const [open, setOpen] = useState(false);
    if (!host)
        return _jsx("sup", { className: "ask-cite", "data-static": "true", children: children });
    if (citation && !citation.found)
        return _jsx("span", { className: "ask-cite-missing", title: "\u4E66\u91CC\u627E\u4E0D\u5230\u8FD9\u4E00\u5904", children: `[[${citeRef}]]` });
    return (_jsxs(HoverCard.Root, { openDelay: 120, closeDelay: 100, open: open, onOpenChange: setOpen, children: [_jsx(HoverCard.Trigger, { asChild: true, children: _jsx(Button, { className: "ask-cite", "aria-label": citation?.page ? `出处 ${String(children)}：第 ${citation.page} 页${citationLabel(citation)}` : `出处 ${String(children)}`, onClick: (event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        if (citation)
                            host.open(citation);
                    }, onFocus: () => setOpen(true), onBlur: () => setOpen(false), children: children }) }), _jsx(HoverCard.Portal, { children: _jsx(HoverCard.Content, { className: "ask-cite-card", side: "top", align: "start", sideOffset: 6, collisionPadding: 12, children: _jsx(Card, { citation: citation, error: error, preview: citation && host.preview ? host.preview(citation) : null }) }) })] }));
}
