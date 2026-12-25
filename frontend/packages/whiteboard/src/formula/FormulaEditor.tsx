// 写一条公式的框：里面就是 LaTeX，不带 `$`。
// - 公式在框上方实时画出来（写错时留着上一次画对的，停手一秒才说哪错了——照 notes-studio）；
// - 打 `\fr` 出补全菜单（带公式预览），↑↓ 选、回车 / Tab 填进去，`\frac{|}{}` 光标停在第一个空里；
// - `{` 自带 `}`、Tab 跳到下一个空、空 `{}` 退格一起删（formula-typing.ts）。
// Esc 或 ⌘/Ctrl+回车 写完。
//
// 以前这个框写的是 Markdown，公式外面包着 `$$`：刚打出 `\` 时文字是 `\$$`，收尾的 `$$` 被当成转义，
// 整段连 `$$` 一起算进公式，预览里就冒出「$$」，还被记成「上一次画对的」（2026-12-25 改成框里只有公式）。

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { applyCompletion, completeLatex, completionQuery, deleteBracePair, latexCommands, typeBrace, type LatexCommand, type LatexEdit } from "../math/latex-assist.js";
import { loadMathEngine, mathEngineReady, mathHtmlNow } from "../math/engine.js";
import { caretCoordinates, type CaretPoint } from "./caret-coordinates.js";
import { applyTextEdit, bareTex, planTab } from "./formula-typing.js";

const COMMANDS = latexCommands();
/** 公式写错时等多久才说（打到一半总是错的）。 */
const ERROR_DELAY_MS = 1000;
/** 补全菜单的宽度：放得下命令名和它画出来的样子。 */
const MENU_WIDTH = 240;

export type FormulaEditorProps = {
  value: string;
  onChange: (value: string) => void;
  /** Esc、⌘/Ctrl+回车：写完了。 */
  onDone?: () => void;
  autoFocus?: boolean;
  placeholder?: string;
};

function useMathEngine(): boolean {
  const [ready, setReady] = useState(mathEngineReady());
  useEffect(() => {
    if (ready) return undefined;
    let cancelled = false;
    loadMathEngine().then(() => {
      if (!cancelled) setReady(true);
    }, () => {});
    return () => {
      cancelled = true;
    };
  }, [ready]);
  return ready;
}

/** 预览画什么：能画对就画；正在打命令、写错了，都留着上一次画对的。 */
export function previewOf(rendered: { html?: string } | null, typingCommand: boolean, lastGood: string): string {
  return typingCommand ? lastGood : rendered?.html ?? lastGood;
}

export function FormulaEditor({ value, onChange, onDone, autoFocus, placeholder }: FormulaEditorProps) {
  const ready = useMathEngine();
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const [caret, setCaret] = useState(value.length);
  const pendingCaret = useRef<number | null>(null);
  const [menuIndex, setMenuIndex] = useState(0);
  const [dismissedQuery, setDismissedQuery] = useState<string | null>(null);
  const [point, setPoint] = useState<CaretPoint | null>(null);

  // 文字变了以后把光标放到该去的地方（改动是我们替用户做的时）。
  useLayoutEffect(() => {
    const area = ref.current;
    if (!area) return;
    if (pendingCaret.current !== null) {
      area.setSelectionRange(pendingCaret.current, pendingCaret.current);
      setCaret(pendingCaret.current);
      pendingCaret.current = null;
    }
    // 高度跟着内容长。
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight}px`;
  }, [value]);

  useEffect(() => {
    if (!autoFocus || !ref.current) return;
    ref.current.focus();
    const end = ref.current.value.length;
    ref.current.setSelectionRange(end, end);
    setCaret(end);
  }, [autoFocus]);

  // 命令补全：光标前是 `\字母`。
  const query = completionQuery(value, caret);
  const queryKey = query ? `${query.from}:${query.prefix}` : null;
  const options: LatexCommand[] = query && queryKey !== dismissedQuery ? completeLatex(query.prefix, COMMANDS) : [];
  const typingCommand = options.length > 0;

  const tex = useMemo(() => bareTex(value), [value]);
  const [lastGood, setLastGood] = useState("");
  const [error, setError] = useState("");
  const rendered = ready && tex ? mathHtmlNow(tex, true) : null;
  useEffect(() => {
    if (!tex) {
      setLastGood("");
      setError("");
      return undefined;
    }
    // 正在打命令时（菜单开着）画出来的是半截命令，不当成「画对的」。
    if (rendered?.html) {
      if (!typingCommand) setLastGood(rendered.html);
      setError("");
      return undefined;
    }
    if (!rendered?.error) return undefined;
    const timer = setTimeout(() => setError(rendered.error ?? ""), ERROR_DELAY_MS);
    return () => clearTimeout(timer);
  }, [tex, rendered?.html, rendered?.error, typingCommand]);
  const previewHtml = previewOf(rendered, typingCommand, lastGood);
  const showError = Boolean(error) && !typingCommand && !rendered?.html;

  useEffect(() => setMenuIndex(0), [queryKey]);

  useLayoutEffect(() => {
    setPoint(ref.current && typingCommand ? caretCoordinates(ref.current, caret) : null);
  }, [caret, value, typingCommand]);

  const apply = (edit: LatexEdit) => {
    const next = applyTextEdit(value, edit);
    if (next === value) {
      // 只挪光标（Tab 跳到下一个空）：文字没变就不会重新渲染，直接挪。
      ref.current?.setSelectionRange(edit.caret, edit.caret);
      setCaret(edit.caret);
      return;
    }
    pendingCaret.current = edit.caret;
    onChange(next);
  };

  const accept = (command: LatexCommand) => {
    if (query) apply(applyCompletion(value, query, command));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const start = event.currentTarget.selectionStart;
    const end = event.currentTarget.selectionEnd;
    if (event.nativeEvent.isComposing) return;
    if (typingCommand) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        setMenuIndex((index) => (index + step + options.length) % options.length);
        return;
      }
      if ((event.key === "Enter" && !event.metaKey && !event.ctrlKey) || event.key === "Tab") {
        event.preventDefault();
        accept(options[Math.min(menuIndex, options.length - 1)]);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setDismissedQuery(queryKey);
        return;
      }
    }
    if (event.key === "Escape" || (event.key === "Enter" && (event.metaKey || event.ctrlKey))) {
      event.preventDefault();
      onDone?.();
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    let edit: LatexEdit | null = null;
    if (event.key === "{" || event.key === "}") edit = typeBrace(value, start, end, event.key);
    else if (event.key === "Backspace") edit = deleteBracePair(value, start, end);
    else if (event.key === "Tab" && !event.shiftKey) edit = planTab(value, start);
    if (edit) {
      event.preventDefault();
      apply(edit);
    }
  };

  const syncCaret = () => {
    if (ref.current) setCaret(ref.current.selectionStart);
  };

  return (
    <div className="wbm-editor">
      <div className={`wbm-preview${showError ? " has-error" : ""}`} aria-live="polite">
        {!ready ? <span className="wbm-preview-note">正在加载公式…</span> : null}
        {previewHtml ? <span className="wbm-preview-math" dangerouslySetInnerHTML={{ __html: previewHtml }} /> : null}
        {showError ? <span className="wbm-preview-error">{error}</span> : null}
      </div>
      <textarea
        ref={ref}
        className="wbm-editor-input"
        value={value}
        rows={1}
        spellCheck={false}
        placeholder={placeholder ?? "\\frac{a}{b}"}
        aria-label="公式（LaTeX）"
        onChange={(event) => {
          setCaret(event.target.selectionStart);
          onChange(event.target.value);
        }}
        onKeyDown={onKeyDown}
        onKeyUp={syncCaret}
        onClick={syncCaret}
        onSelect={syncCaret}
      />
      {typingCommand && point ? (
        <ul
          className="wbm-menu"
          role="listbox"
          aria-label="LaTeX 命令"
          // 不超出框的右边。
          style={{ left: Math.max(0, Math.min(point.left, (ref.current?.clientWidth ?? 0) - MENU_WIDTH)), top: (ref.current?.offsetTop ?? 0) + point.top + point.height + 4, width: MENU_WIDTH }}
        >
          {options.map((command, index) => {
            const preview = ready && command.preview ? mathHtmlNow(command.preview, false) : null;
            return (
              <li
                key={command.name}
                role="option"
                aria-selected={index === menuIndex}
                className={`wbm-menu-item${index === menuIndex ? " is-active" : ""}`}
                onMouseDown={(event) => {
                  event.preventDefault();
                  accept(command);
                }}
                onMouseEnter={() => setMenuIndex(index)}
              >
                <code className="wbm-menu-name">{command.name}</code>
                {preview?.html ? <span className="wbm-menu-preview" dangerouslySetInnerHTML={{ __html: preview.html }} /> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
