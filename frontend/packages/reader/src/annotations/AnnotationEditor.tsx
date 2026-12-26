// 就地写批注、改笔记（2026-12-24）：没有「存 / 取消」两颗按钮，点到别处、⌘Enter、Esc、关面板都算写完，自动存。
// 字一敲就进草稿（annotation-drafts），怎么存在 use-annotation-saver；没存成时框留着、字还在，底下写原因。
import { useEffect, useRef, useState, type ReactElement } from "react";

import { NoteInput } from "../ask/notes/note-text.js";
import type { ReaderAnnotation } from "../shared/content/reader-annotations.js";
import type { AnnotationSaver } from "./use-annotation-saver.js";

export function AnnotationEditor({ entry, saver, focused, at, onDone }: {
  entry: ReaderAnnotation;
  saver: Pick<AnnotationSaver, "drafts" | "failures" | "flush">;
  /** 正在写的那条才抢焦点；没存成留着的那几条不抢。 */
  focused: boolean;
  /** 点着哪里开始改的（屏幕上的一点）：光标落在那儿；没有就在最后。 */
  at?: { x: number; y: number } | null;
  onDone: (key: string) => void;
}): ReactElement {
  const { drafts, flush } = saver;
  const failure = saver.failures[entry.key];
  const [text, setText] = useState(() => drafts.get(entry.key)?.text ?? entry.body);
  const latest = useRef({ entry, flush });
  latest.current = { entry, flush };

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
      <NoteInput
        autoFocus={focused && (at ?? true)}
        value={text}
        placeholder="写点什么"
        label={entry.highlight ? "批注" : "笔记"}
        onChange={(next) => {
          setText(next);
          drafts.set(entry.key, { text: next, base: drafts.get(entry.key)?.base ?? entry.body });
        }}
        // 切到别的窗口也会失焦：只存，不收起，回来接着写。
        onBlur={() => void finish(document.hasFocus())}
        onSubmit={() => void finish(true)}
        onEscape={() => void finish(true)}
      />
      {failure ? <p className="reader-annotation-failure" role="alert">没存成：{failure}</p> : null}
    </div>
  );
}
