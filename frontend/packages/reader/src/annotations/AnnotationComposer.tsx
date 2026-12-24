// 批注面板底下的「记一笔」（2026-12-24）：不选字，直接给正读的这一页记一条。平时一行，点进去才展开；没记下的字收起、关面板都留着。
import { useState, type ReactElement } from "react";
import { Button, Textarea } from "@retainpdf/ui";

import { isComposingKey } from "../shared/composing-key.js";

export function AnnotationComposer({ text, onText, currentPage, onSave }: {
  text: string;
  onText: (text: string) => void;
  currentPage: () => number;
  /** 记在这一页；没存成会抛错。 */
  onSave: (page: number, body: string) => Promise<void>;
}): ReactElement {
  // 记在哪一页：点进来那一下正读的页，写的时候翻书也不变。
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const open = page > 0;
  const save = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    setFailure("");
    try {
      await onSave(page || currentPage() || 1, text.trim());
      onText("");
      setPage(0);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="reader-annotation-composer" data-open={open ? "true" : undefined} onSubmit={(event) => { event.preventDefault(); void save(); }}>
      <Textarea
        rows={open ? 3 : 1}
        value={text}
        placeholder="给这一页记一笔…"
        aria-label="给这一页记一笔"
        onFocus={() => setPage((current) => current || currentPage() || 1)}
        onBlur={() => { if (!text.trim()) setPage(0); }}
        onChange={(event) => onText(event.target.value)}
        onKeyDown={(event) => {
          if (isComposingKey(event.nativeEvent)) return;
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            void save();
          } else if (event.key === "Escape") {
            event.stopPropagation();
            event.currentTarget.blur();
          }
        }}
      />
      {open ? (
        <div className="reader-annotation-composer-foot">
          <span>{failure ? `没存成：${failure}` : `第 ${page} 页`}</span>
          <Button type="submit" variant="primary" size="sm" pending={busy} disabled={!text.trim()}>记下</Button>
        </div>
      ) : null}
    </form>
  );
}
