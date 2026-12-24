// 就地写批注、改笔记（2026-12-24）：没有「存 / 取消」两颗按钮，点到别处、⌘Enter、Esc、关面板都算写完，自动存。
// 没存成时框留着、字还在，底下写原因。
import { useEffect, useRef, useState, type ReactElement } from "react";
import { Textarea } from "@retainpdf/ui";

import { isComposingKey } from "../shared/composing-key.js";
import type { ReaderAnnotation } from "../shared/content/reader-annotations.js";

export function AnnotationEditor({ entry, onSave, onDone }: {
  entry: ReaderAnnotation;
  onSave: (entry: ReaderAnnotation, body: string) => Promise<void>;
  onDone: (key: string) => void;
}): ReactElement {
  const [text, setText] = useState(entry.body);
  const [failure, setFailure] = useState("");
  const latest = useRef({ text, entry, onSave });
  latest.current = { text, entry, onSave };
  const saving = useRef(false);
  const settled = useRef(false);

  const finish = async (close: boolean) => {
    if (saving.current) return;
    saving.current = true;
    setFailure("");
    try {
      await latest.current.onSave(latest.current.entry, latest.current.text);
      if (close) {
        settled.current = true;
        onDone(entry.key);
      }
    } catch (error) {
      setFailure(error instanceof Error ? error.message : String(error));
    } finally {
      saving.current = false;
    }
  };

  // 关面板、换书时编辑框直接没了，不会有 blur：在这里把没存的存掉。
  useEffect(() => () => {
    if (!settled.current && !saving.current) void latest.current.onSave(latest.current.entry, latest.current.text).catch(() => {});
  }, []);

  return (
    <div className="reader-annotation-editor">
      <Textarea
        autoFocus
        // 光标放在最后，接着写。
        onFocus={(event) => event.currentTarget.setSelectionRange(text.length, text.length)}
        rows={3}
        value={text}
        placeholder="写点什么（Markdown，公式写 $…$）"
        aria-label={entry.highlight ? "批注" : "笔记"}
        onChange={(event) => setText(event.target.value)}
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
