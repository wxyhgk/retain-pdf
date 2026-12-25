// 「书本」开着时底栏中间立着的那排笔（2026-12-25 用户：「我建议我们学习他们的这个」，指 Folio 的托盘）：
// 钢笔、铅笔、荧光笔、橡皮，拿在手里的那支往上抽出来一截，再点一下放回去；后面是撤销、重做。
// 书桌上摆得下的时候笔在书桌上（BookDesk），这里只剩撤销、重做；窄屏、放大了够不着书桌才摆出来。
// 荧光笔顺着字划就是一条高亮（和选字后点「高亮」存在一处，批注面板里也有），只有一种黄。
import { useEffect, useRef, type ReactElement } from "react";
import { LampDesk, Redo2, Undo2 } from "lucide-react";
import { Button } from "@retainpdf/ui";

import { BAR_ICON } from "../components/react-pdf/bar-icon.js";
import { INK_COLORS, type InkTool } from "../hooks/use-reader-ink.js";
import { rgbOf } from "./ink-colors.js";
import { useBookTools } from "./use-book-tools.js";
import type { BookHistory } from "./use-book-history.js";

const TOOLS: readonly { tool: InkTool; picture: string; label: string; title: string }[] = [
  { tool: "pen", picture: "pen", label: "钢笔", title: "钢笔" },
  { tool: "pencil", picture: "pencil", label: "铅笔", title: "铅笔" },
  { tool: "highlighter", picture: "marker", label: "荧光笔", title: "荧光笔：顺着字划就是高亮，空白处随手画" },
  { tool: "eraser", picture: "eraser", label: "橡皮", title: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" },
];

function ToolPicture({ picture, color }: { picture: string; color: string }): ReactElement {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    // 图和画法在「书本」那一块里，用到才下载。
    void import("./folio/tool-pictures.js").then(({ drawTool }) => drawTool(element, picture, rgbOf(color, element))).catch(() => {});
  }, [picture, color]);
  return <canvas ref={canvas} aria-hidden />;
}

export function BookTray({ history, desk, lit, onLamp }: { history: BookHistory; desk: boolean; lit: boolean; onLamp: () => void }): ReactElement | null {
  const { ink } = useBookTools();
  if (!ink) return null;
  return (
    <>
      <div className="reader-book-tray" data-desk-open={desk ? "true" : undefined} role="group" aria-label="笔">
        {(desk ? [] : TOOLS).map(({ tool, picture, label, title }) => (
          <span key={tool} className="reader-book-tool-slot">
            <Button
              className="reader-book-tool"
              aria-label={label}
              title={title}
              aria-pressed={ink.tool === tool}
              data-book-tool={tool}
              onClick={() => ink.setTool(ink.tool === tool ? null : tool)}
            >
              <ToolPicture picture={picture} color={tool === "pen" ? `var(--${ink.color})` : tool === "pencil" ? "#303034" : "#f4e400"} />
            </Button>
            {tool === "pen" && ink.tool === "pen" ? (
              <span className="reader-book-inks" role="group" aria-label="钢笔颜色">
                {INK_COLORS.map((color) => (
                  <Button
                    key={color.key}
                    className="reader-book-ink"
                    aria-label={`${color.label}色`}
                    title={`${color.label}色`}
                    aria-pressed={ink.color === color.key}
                    style={{ color: `var(--${color.key})` }}
                    onClick={() => ink.setColor(color.key)}
                  >
                    <span aria-hidden />
                  </Button>
                ))}
              </span>
            ) : null}
          </span>
        ))}
        <Button className="reader-react-hud-btn" aria-label="撤销" title="撤销（⌘Z）" disabled={!history.canUndo} onClick={history.undo}>
          <Undo2 {...BAR_ICON} aria-hidden />
        </Button>
        <Button className="reader-react-hud-btn" aria-label="重做" title="重做（⇧⌘Z）" disabled={!history.canRedo} onClick={history.redo}>
          <Redo2 {...BAR_ICON} aria-hidden />
        </Button>
        {desk ? null : (
          <Button className="reader-react-hud-btn" aria-label="台灯" title={lit ? "关灯" : "开灯"} aria-pressed={lit} onClick={onLamp}>
            <LampDesk {...BAR_ICON} aria-hidden />
          </Button>
        )}
      </div>
    </>
  );
}
