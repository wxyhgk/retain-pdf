// 一套笔：红、墨、绿三支钢笔，铅笔，荧光笔，橡皮（2026-12-25 用户：「上下滚动页面的画笔也换成这套笔」）。
// 「书本」里它们摆在书桌上（book/BookDesk），上下滚动页面的画笔菜单、手机上书本的底栏用这里的一排小图，都是同一套。
// 每种颜色就是一支笔，不另外选颜色；荧光笔只有一种黄（和高亮一样）。
import { useEffect, useRef, useState, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import { rgbOf } from "../../book/ink-colors.js";
import type { ToolPictureKind } from "../../book/tool-pictures.js";
import type { ReaderInk } from "../../hooks/use-reader-ink.js";

export type InkPen = "pencil" | "danger" | "accent" | "ok" | "highlighter";
export type InkHeld = InkPen | "eraser";

export const INK_PENS: readonly string[] = ["danger", "accent", "ok"] satisfies InkPen[];

export const INK_TOOLS: readonly { key: InkHeld; picture: ToolPictureKind; label: string; title?: string }[] = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" },
];

/** 画笔状态 → 手里是哪一支。以前还能选黄钢笔，现在没有了，存着黄的按红的算。 */
export function heldOf(ink: Pick<ReaderInk, "tool" | "color"> | null): InkHeld | null {
  if (!ink?.tool) return null;
  return ink.tool === "pen" ? ((INK_PENS.includes(ink.color) ? ink.color : "danger") as InkPen) : ink.tool;
}

/** 拿起一支；已经在手里的放回去（null 也是放回去）。 */
export function pickTool(ink: ReaderInk, key: InkHeld | null): void {
  if (!key || key === heldOf(ink)) ink.setTool(null);
  else if (INK_PENS.includes(key)) {
    ink.setColor(key);
    ink.setTool("pen");
  } else ink.setTool(key as "pencil" | "highlighter" | "eraser");
}

const tintOf = (key: InkHeld, host: HTMLElement) => (INK_PENS.includes(key) ? rgbOf(`var(--${key})`, host) : [0, 0, 0]);

function ToolPicture({ tool, picture }: { tool: InkHeld; picture: ToolPictureKind }): ReactElement {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    void import("../../book/tool-pictures.js").then(({ drawTool }) => drawTool(element, picture, "stand", tintOf(tool, element))).catch(() => {});
  }, [tool, picture]);
  return <canvas ref={canvas} aria-hidden />;
}

/** 立着的一排：拿在手里的那支往上抽出来一截，再点一下放回去。 */
export function InkToolRow({ ink, titles, onPick }: { ink: ReaderInk; titles?: Partial<Record<InkHeld, string>>; onPick?: () => void }): ReactElement {
  const held = heldOf(ink);
  return (
    <>
      {INK_TOOLS.map(({ key, picture, label }) => (
        <Button
          key={key}
          className="reader-ink-pen"
          aria-label={label}
          title={titles?.[key] ?? label}
          aria-pressed={held === key}
          data-ink-tool={key}
          onClick={() => {
            pickTool(ink, key);
            onPick?.();
          }}
        >
          <ToolPicture tool={key} picture={picture} />
        </Button>
      ))}
    </>
  );
}

/** 上下滚动的书页上，鼠标就是手里那支笔；图还没下载好、浏览器不认时照旧是十字。 */
export function useToolCursor(ink: ReaderInk): string | undefined {
  const held = heldOf(ink);
  const [cursor, setCursor] = useState<{ held: InkHeld; css: string } | null>(null);
  useEffect(() => {
    const picture = INK_TOOLS.find(({ key }) => key === held)?.picture;
    if (!held || !picture) return undefined;
    let stale = false;
    void import("../../book/tool-pictures.js")
      .then(({ toolCursor }) => toolCursor(picture, tintOf(held, document.body)))
      .then((css) => { if (!stale) setCursor({ held, css }); })
      .catch(() => {});
    return () => { stale = true; };
  }, [held]);
  return held && cursor?.held === held ? cursor.css : undefined;
}
