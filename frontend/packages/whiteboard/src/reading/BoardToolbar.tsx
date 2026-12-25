// 白板底下那条：工具、三种颜色、撤销和看全部。栏窄时一组一组往下折。
import { memo, type ReactElement, type ReactNode } from "react";
import {
  ArrowIcon, BAR_ICON, CropIcon, DownloadIcon, EllipseIcon, EraserIcon, FitIcon, FormulaIcon, InkIcon, PanIcon, RectIcon, RedoIcon, SelectIcon, TextIcon, UndoIcon,
  type Icon,
} from "@retainpdf/icons";
import { IconButton } from "@retainpdf/ui";

import { INKS } from "./elements.js";

export type BoardTool = "selection" | "hand" | "freedraw" | "rectangle" | "ellipse" | "arrow" | "text" | "eraser";

const TOOLS: ReadonlyArray<{ tool: BoardTool; label: string; Icon: Icon }> = [
  { tool: "selection", label: "选择（V）", Icon: SelectIcon },
  { tool: "hand", label: "移动画布（H，或按住空格拖）", Icon: PanIcon },
  { tool: "freedraw", label: "笔（P）", Icon: InkIcon },
  { tool: "rectangle", label: "方框（R）", Icon: RectIcon },
  { tool: "ellipse", label: "圆（O）", Icon: EllipseIcon },
  { tool: "arrow", label: "箭头（A）", Icon: ArrowIcon },
  { tool: "text", label: "文字（T）", Icon: TextIcon },
  { tool: "eraser", label: "橡皮（E）", Icon: EraserIcon },
];

function Group({ label, children }: { label: string; children: ReactNode }) {
  return <div className="rb-tools-group" role="group" aria-label={label}>{children}</div>;
}

export type BoardToolbarProps = {
  tool: string;
  ink: string;
  canUndo: boolean;
  canRedo: boolean;
  empty: boolean;
  /** 从书上截一块；why 是现在不能截的原因。 */
  crop?: { onCrop: () => void; why?: string };
  onTool: (tool: BoardTool) => void;
  onInk: (color: string) => void;
  onFormula: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onFit: () => void;
  onExport: () => void;
};

export const BoardToolbar = memo(function BoardToolbar({ tool, ink, canUndo, canRedo, empty, crop, onTool, onInk, onFormula, onUndo, onRedo, onFit, onExport }: BoardToolbarProps): ReactElement {
  return (
    <div className="rb-tools" role="toolbar" aria-label="白板工具">
      <Group label="工具">
        {TOOLS.map(({ tool: name, label, Icon }) => (
          <IconButton key={name} label={label} aria-pressed={tool === name} onClick={() => onTool(name)}><Icon {...BAR_ICON} aria-hidden /></IconButton>
        ))}
        <IconButton label="公式" onClick={onFormula}><FormulaIcon {...BAR_ICON} aria-hidden /></IconButton>
        {crop ? <IconButton label={crop.why ? `从书上截一块（${crop.why}）` : "从书上截一块"} disabled={Boolean(crop.why)} onClick={crop.onCrop}><CropIcon {...BAR_ICON} aria-hidden /></IconButton> : null}
      </Group>
      <Group label="颜色">
        {INKS.map(({ color, label }) => (
          <IconButton key={color} className="rb-ink" label={`${label}色`} aria-pressed={ink === color} onClick={() => onInk(color)}><span style={{ background: color }} /></IconButton>
        ))}
      </Group>
      <Group label="整张板">
        <IconButton label={canUndo ? "撤销" : "撤销（没有可撤的）"} disabled={!canUndo} onClick={onUndo}><UndoIcon {...BAR_ICON} aria-hidden /></IconButton>
        <IconButton label={canRedo ? "重做" : "重做（没有可重做的）"} disabled={!canRedo} onClick={onRedo}><RedoIcon {...BAR_ICON} aria-hidden /></IconButton>
        <IconButton label={empty ? "看全部（板上还没有东西）" : "看全部"} disabled={empty} onClick={onFit}><FitIcon {...BAR_ICON} aria-hidden /></IconButton>
        <IconButton label={empty ? "存成图片（板上还没有东西）" : "存成图片（PNG）"} disabled={empty} onClick={onExport}><DownloadIcon {...BAR_ICON} aria-hidden /></IconButton>
      </Group>
    </div>
  );
});
