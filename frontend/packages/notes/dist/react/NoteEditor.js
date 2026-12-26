import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * 写笔记的框。编辑器按需下载：没下好（或下载失败）时是一个普通输入框，照样能写；下好了接着用已经写的字换上，
 * 正在用输入法拼字就等拼完再换。值进出都是 Markdown，每改一下给一次 `onChange`。
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Textarea } from '@retainpdf/ui';
import { editorChunk } from './chunks.js';
import { useKatexStylesheet } from './katex-link.js';
const composingKey = (event) => Boolean(event.isComposing) || event.keyCode === 229;
export function NoteEditor(props) {
    const { value, label, placeholder = '', className = '', autoFocus = false, rows = 3, load = 'now', katexStylesheetUrl, ref } = props;
    const wrapper = useRef(null);
    const host = useRef(null);
    const plain = useRef(null);
    const handle = useRef(null);
    /** 最新的字，和最近一次告诉外面的一样；外面的 `value` 和它不同，就是外面换了内容。 */
    const text = useRef(value);
    const latest = useRef(props);
    latest.current = props;
    const [wanted, setWanted] = useState(load === 'now');
    const [ready, setReady] = useState(false);
    const point = typeof autoFocus === 'object' ? autoFocus : null;
    const firstValue = useRef(value);
    const placed = useRef(false);
    useKatexStylesheet(katexStylesheetUrl);
    const changed = (markdown) => {
        text.current = markdown;
        latest.current.onChange(markdown);
    };
    useLayoutEffect(() => {
        if (value === text.current)
            return;
        text.current = value;
        handle.current?.replace(value);
    }, [value]);
    useEffect(() => {
        const holder = host.current;
        if (!wanted || !holder)
            return undefined;
        let alive = true;
        const start = async () => {
            const { createNoteEditor } = await editorChunk.get();
            let made = null;
            while (!made) {
                await settled(plain.current);
                if (!alive)
                    return;
                const from = text.current;
                const next = await createNoteEditor({
                    host: holder,
                    value: from,
                    label,
                    placeholder,
                    onChange: changed,
                    onSubmit: () => latest.current.onSubmit?.(),
                    onEscape: () => latest.current.onEscape?.(),
                });
                // 装的这一会儿收起来了，或者又写了字、又开始拼字：后面两样用新的字再装一次。
                if (alive && from === text.current && !composing.has(plain.current))
                    made = next;
                else
                    next.destroy();
                if (!alive)
                    return;
            }
            const writing = wrapper.current?.contains(document.activeElement) ?? false;
            holder.hidden = false;
            handle.current = made;
            // 先把焦点接过来再撤掉输入框：焦点一直在框里，不算离开。
            if (writing) {
                made.focus(null);
                if (point && text.current === firstValue.current) {
                    // 输入框还占着上面的位置，那一点落不到字上：先让开再找。
                    if (plain.current)
                        plain.current.style.display = 'none';
                    made.focus(point);
                }
            }
            setReady(true);
        };
        // 没下成：输入框留着，照样能写。
        start().catch(() => { });
        return () => {
            alive = false;
            handle.current?.destroy();
            handle.current = null;
        };
        // 名字、占位只在装的时候用。
    }, [wanted]);
    return (_jsxs("div", { ref: (element) => {
            wrapper.current = element;
            if (typeof ref === 'function')
                ref(element);
            else if (ref)
                ref.current = element;
        }, className: `note-editor ${className}`.trim(), "data-ready": ready ? 'true' : undefined, onFocus: (event) => {
            setWanted(true);
            if (!event.currentTarget.contains(event.relatedTarget))
                latest.current.onFocus?.();
        }, onBlur: (event) => {
            const box = event.currentTarget;
            if (box.contains(event.relatedTarget))
                return;
            // 公式的源码框收起来那一下也会失焦，紧接着焦点就回到字里：等这一步做完再看。切到别的窗口时焦点还记在框里，照样算。
            queueMicrotask(() => {
                if (!document.hasFocus() || !box.contains(document.activeElement))
                    latest.current.onBlur?.();
            });
        }, children: [ready ? null : (_jsx(Textarea, { ref: (element) => {
                    plain.current = element;
                    if (element)
                        watchComposing(element);
                }, className: "note-editor-plain", autoFocus: Boolean(autoFocus), rows: rows, value: value, placeholder: placeholder, "aria-label": label, onFocus: (event) => {
                    // 刚打开时光标放在最后，接着写；切到别的窗口再回来，留在原来的地方。
                    if (!placed.current)
                        event.currentTarget.setSelectionRange(value.length, value.length);
                    placed.current = true;
                }, onChange: (event) => changed(event.target.value), onKeyDown: (event) => {
                    if (composingKey(event.nativeEvent)) {
                        if (event.key === 'Escape')
                            event.stopPropagation();
                        return;
                    }
                    const submit = event.key === 'Enter' && (event.metaKey || event.ctrlKey) && latest.current.onSubmit;
                    const escape = event.key === 'Escape' && latest.current.onEscape;
                    if (!submit && !escape)
                        return;
                    event.preventDefault();
                    event.stopPropagation();
                    (submit || escape || (() => { }))();
                } })), _jsx("div", { ref: host, className: "note-editor-host", hidden: !ready })] }));
}
/** 正在用输入法拼字的输入框。 */
const composing = new WeakSet();
const watched = new WeakSet();
function watchComposing(element) {
    if (watched.has(element))
        return;
    watched.add(element);
    element.addEventListener('compositionstart', () => composing.add(element));
    element.addEventListener('compositionend', () => composing.delete(element));
}
/** 等到能换：没在拼字，也没在字中间改（换上编辑器光标会跑到末尾）。 */
function settled(element) {
    const busy = () => element !== null && (composing.has(element) || (document.activeElement === element && element.selectionStart !== element.value.length));
    if (!element || !busy())
        return Promise.resolve();
    return new Promise((done) => {
        // 拼完那一下的 input 事件在 compositionend 之后才来，所以隔一拍再看。
        const look = () => setTimeout(() => {
            if (busy())
                return;
            for (const name of WHEN_SETTLED)
                element.removeEventListener(name, look);
            done();
        });
        for (const name of WHEN_SETTLED)
            element.addEventListener(name, look);
    });
}
const WHEN_SETTLED = ['compositionend', 'keyup', 'click', 'blur'];
