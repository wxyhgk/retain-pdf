// 画笔作为内置扩展（2026-11-27）：笔迹按书存在本机（hooks/use-reader-ink）。
// 登记：右下角（手机是底下那条线）的「画笔」（拿起来那里就立着那套笔，ReaderCorners、ReaderLine）、右键菜单里的笔和颜色那一排、每页的笔迹层、
// 画笔模式下占着指针（书页不出悬停框、不让拖选）、快捷键说明。P 进出画笔、Esc 退出、⌘Z 撤销在 useInkShortcuts 里自己监听。
import { useMemo, type ReactElement } from "react";
import { BAR_ICON, EraserIcon, HighlightIcon, InkIcon } from "@retainpdf/icons";

import { ReaderInkMenuSection, useInkShortcuts } from "../../components/react-pdf/ReaderInkPalette.js";
import { pickTool, useToolCursor } from "../../components/react-pdf/InkTools.js";
import { inkCss, onPane, useReaderInk, type ReaderInk } from "../../hooks/use-reader-ink.js";
import { InkLayer } from "../../pdf/InkLayer.js";
import { useReaderApi, useReaderContribution } from "../registry.js";
import type { ReaderContribution, ReaderExtension } from "../types.js";

const SHORTCUTS = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" },
] as const;

/** 画笔往贡献表里放的东西（单独拿出来，测试不用起整个扩展）。 */
export function inkContribution(ink: ReaderInk, cursor?: string): ReaderContribution {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: InkIcon,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: (
        <span className="reader-ink-mark" aria-hidden>
          <InkIcon {...BAR_ICON} />
          <span className="reader-ink-dot" style={{ background: inkCss(ink.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: ink.tool === "pencil" ? "pencil" : "pen", color: ink.color }) }} />
        </span>
      ),
      place: "bottom",
      pressed: Boolean(ink.tool),
      onClick: () => ink.setTool(ink.tool ? null : "pen"),
    },
    { key: "highlighter", label: "荧光笔", Icon: HighlightIcon, place: "bottom", corner: true, onClick: () => pickTool(ink, "highlighter") },
    { key: "eraser", label: "橡皮", Icon: EraserIcon, place: "bottom", corner: true, onClick: () => pickTool(ink, "eraser") }],
    menuSection: ({ page, close }) => <ReaderInkMenuSection ink={ink} page={page} onPick={close} />,
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page, pane, width, height, active }) => (active ? <InkLayer page={page} pane={pane} width={width} height={height} ink={ink} cursor={cursor} /> : null),
    book: {
      ink,
      paint: (page, pane) => ink.strokes.filter((stroke) => onPane(stroke, page, pane)).map((stroke) => ({ kind: "stroke", ...stroke })),
    },
    takesPointer: Boolean(ink.tool),
    shortcuts: SHORTCUTS,
  };
}

function InkExtension(): ReactElement | null {
  const api = useReaderApi();
  const ink = useReaderInk(api.resetKey);
  useInkShortcuts(ink);
  const cursor = useToolCursor(ink);
  const contribution = useMemo(() => inkContribution(ink, cursor), [ink, cursor]);
  useReaderContribution(contribution);
  return null;
}

export const readerInkExtension: ReaderExtension = { id: "ink", title: "画笔", Component: InkExtension };
