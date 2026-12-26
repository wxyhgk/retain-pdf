// 笔记面板底下的「记一笔」（2026-12-24）：不选字，直接给正读的这一页记一条。平时一行，点进去才展开；没记下的字收起、关面板、刷新都留着。
import { useEffect, useRef, useState, type ReactElement } from "react";
import { Button, Textarea } from "@retainpdf/ui";

import { isComposingKey } from "../shared/composing-key.js";
import { PAGE_DRAFT, type AnnotationDrafts } from "./annotation-drafts.js";

export function AnnotationComposer({ drafts, currentPage, onSave }: {
  drafts: AnnotationDrafts;
  currentPage: () => number;
  /** 记在这一页；没存成会抛错。 */
  onSave: (page: number, body: string) => Promise<void>;
}): ReactElement {
  const [text, setText] = useState(() => drafts.get(PAGE_DRAFT)?.text ?? "");
  // 记在哪一页：点进来那一下正读的页，写的时候翻书也不变。
  const [page, setPage] = useState(() => Number(drafts.get(PAGE_DRAFT)?.base) || 0);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const input = useRef<HTMLTextAreaElement | null>(null);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const open = page > 0;
  const write = (next: string, on: number) => {
    setText(next);
    drafts.set(PAGE_DRAFT, next.trim() ? { text: next, base: String(on) } : null);
  };
  const save = async () => {
    if (!text.trim() || busy) return;
    const on = page || currentPage() || 1;
    setBusy(true);
    setFailure("");
    try {
      await onSave(on, text.trim());
      // 存的当口又写了几个字：只拿掉存过的那一截，剩下的留着。
      const now = drafts.get(PAGE_DRAFT)?.text ?? "";
      const rest = now === text ? "" : now.startsWith(text) ? now.slice(text.length).trimStart() : now;
      const typing = mounted.current && input.current !== null && document.activeElement === input.current;
      const next = rest || typing ? currentPage() || 1 : 0;
      write(rest, next);
      setPage(next);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="reader-annotation-composer" data-open={open ? "true" : undefined} onSubmit={(event) => { event.preventDefault(); void save(); }}>
      <Textarea
        ref={input}
        rows={open ? 3 : 1}
        value={text}
        placeholder="给这一页记一笔…"
        aria-label="给这一页记一笔"
        onFocus={() => setPage((current) => current || currentPage() || 1)}
        onBlur={() => { if (!text.trim()) setPage(0); }}
        onChange={(event) => write(event.target.value, page || currentPage() || 1)}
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
