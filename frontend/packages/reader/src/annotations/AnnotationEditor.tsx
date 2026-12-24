// 就地写批注、改笔记（2026-12-24）：没有「存 / 取消」两颗按钮，点到别处、⌘Enter、Esc、关面板都算写完，自动存。
// 字一敲就进草稿（annotation-drafts），怎么存在 use-annotation-saver；没存成时框留着、字还在，底下写原因。
import { useEffect, useRef, useState, type ReactElement } from "react";
import { Textarea } from "@retainpdf/ui";

import { isComposingKey } from "../shared/composing-key.js";
import type { ReaderAnnotation } from "../shared/content/reader-annotations.js";
import type { AnnotationSaver } from "./use-annotation-saver.js";

export function AnnotationEditor({ entry, saver, focused, onDone }: {
  entry: ReaderAnnotation;
  saver: Pick<AnnotationSaver, "drafts" | "failures" | "flush">;
  /** 正在写的那条才抢焦点；没存成留着的那几条不抢。 */
  focused: boolean;
  onDone: (key: string) => void;
}): ReactElement {
  const { drafts, flush } = saver;
  const failure = saver.failures[entry.key];
  const [text, setText] = useState(() => drafts.get(entry.key)?.text ?? entry.body);
  const latest = useRef({ entry, flush });
  latest.current = { entry, flush };
  const placed = useRef(false);

  const finish = async (close: boolean) => {
    try {
      await flush(entry);
      // 存的当口又写了几个字：不收起。
      if (close && !drafts.get(entry.key)) onDone(entry.key);
    } catch { /* 原因在 failures 里 */ }
  };

  // 关面板、换书时编辑框直接没了，不会有 blur：在这里把没存的存掉。
  useEffect(() => () => { void latest.current.flush(latest.current.entry).catch(() => {}); }, []);

  return (
    <div className="reader-annotation-editor">
      <Textarea
        autoFocus={focused}
        // 刚打开时光标放在最后，接着写；切到别的窗口再回来，留在原来的地方。
        onFocus={(event) => {
          if (!placed.current) event.currentTarget.setSelectionRange(text.length, text.length);
          placed.current = true;
        }}
        rows={3}
        value={text}
        placeholder="写点什么（Markdown，公式写 $…$）"
        aria-label={entry.highlight ? "批注" : "笔记"}
        onChange={(event) => {
          setText(event.target.value);
          drafts.set(entry.key, { text: event.target.value, base: drafts.get(entry.key)?.base ?? entry.body });
        }}
        // 切到别的窗口也会失焦：只存，不收起，回来接着写。
        onBlur={() => void finish(document.hasFocus())}
        onKeyDown={(event) => {
          if (isComposingKey(event.nativeEvent)) return;
          if (event.key === "Escape" || (event.key === "Enter" && (event.metaKey || event.ctrlKey))) {
            event.preventDefault();
            event.stopPropagation();
            void finish(true);
          }
        }}
      />
      {failure ? <p className="reader-annotation-failure" role="alert">没存成：{failure}</p> : null}
    </div>
  );
}
