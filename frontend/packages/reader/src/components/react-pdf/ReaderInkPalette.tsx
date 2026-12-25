// 画笔的工具条：右键书页弹出的菜单里那一排（ReaderInkMenuSection，菜单本身是 ReaderPageMenu），和底栏「画笔 ▾」弹出来的。
// 两处是同一排：笔是书桌上那套（InkTools.tsx），撤销、清掉、退出是线条图标，名字在悬停里。
// 快捷键：P 进入 / 退出画笔，Esc 退出，画笔模式下 ⌘Z / Ctrl+Z 撤销（光标在输入框里时都不接）。
import { useEffect, useRef, type ReactElement } from "react";
import { BAR_ICON, CloseIcon, DeleteIcon, UndoIcon } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import type { ReaderInk } from "../../hooks/use-reader-ink.js";
import { InkToolRow } from "./InkTools.js";

function isTyping(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}

/** 一排：那套笔、撤销、清掉这一页（右键菜单里才有）、退出画笔（在画笔模式时才有）。 */
function InkTools({ ink, page = 0, onPick }: { ink: ReaderInk; page?: number; onPick?: () => void }): ReactElement {
  const done = () => onPick?.();
  return (
    <>
      <InkToolRow ink={ink} onPick={done} />
      <span className="reader-ink-sep" aria-hidden />
      <Button className="reader-ink-tool" aria-label="撤销" title="撤销（⌘Z）" onClick={ink.undo}>
        <UndoIcon {...BAR_ICON} aria-hidden />
      </Button>
      {page > 0 ? (
        <Button
          className="reader-ink-tool"
          aria-label={`清掉第 ${page} 页的笔迹`}
          title={`清掉第 ${page} 页的笔迹`}
          onClick={() => {
            ink.clearPage(page);
            done();
          }}
        >
          <DeleteIcon {...BAR_ICON} aria-hidden />
        </Button>
      ) : null}
      {ink.tool ? (
        <Button
          className="reader-ink-tool"
          aria-label="退出画笔"
          title="退出画笔（Esc）"
          data-ink-exit="true"
          onClick={() => {
            ink.setTool(null);
            done();
          }}
        >
          <CloseIcon {...BAR_ICON} aria-hidden />
        </Button>
      ) : null}
    </>
  );
}

/** 画笔那一排：右键菜单里（画笔扩展登记的 menuSection；菜单本身是 ReaderPageMenu）和底栏「画笔 ▾」弹出来的都是它。 */
export function ReaderInkMenuSection({ ink, page, onPick }: { ink: ReaderInk; page?: number; onPick: () => void }): ReactElement {
  return (
    <div className="reader-ink-bar is-menu" role="menu" aria-label="画笔">
      <InkTools ink={ink} page={page} onPick={onPick} />
    </div>
  );
}

/** P 进入 / 退出画笔，Esc 退出，画笔模式下 ⌘Z / Ctrl+Z 撤销。 */
export function useInkShortcuts(ink: ReaderInk): void {
  const ref = useRef(ink);
  ref.current = ink;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      const current = ref.current;
      const plain = !event.metaKey && !event.ctrlKey && !event.altKey;
      if (plain && !event.repeat && (event.key === "p" || event.key === "P")) {
        event.preventDefault();
        current.setTool(current.tool ? null : "pen");
      } else if (event.key === "Escape" && current.tool) {
        current.setTool(null);
      } else if (current.tool && (event.metaKey || event.ctrlKey) && !event.shiftKey && (event.key === "z" || event.key === "Z")) {
        event.preventDefault();
        current.undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
