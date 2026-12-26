/** dock 的 tab 清单 —— 阅读页**唯一**的面板启动器。
 *
 * ## 为什么这是纯函数，而不是 dock 组件里的一段 JSX
 *
 * 「每个面板都进得去」这件事必须能被测到，而测一段 JSX 要么起 DOM 要么对源码
 * 做正则 —— 后者在实现改个变量名之后照样绿。做成纯函数，门禁就能直接把
 * READER_ASSISTANT_PANEL_IDS 和这里返回的 id 集合对账。
 *
 */
import type { Icon as IconType } from "@retainpdf/icons";
import type { ReaderAssistantPanel } from "../../shared/types/reader-assistant-panels.js";
import { BUILTIN_READER_EXTENSIONS } from "../../extensions/builtin.js";
import type { ReaderExtension } from "../../extensions/types.js";

export type ReaderDockTab = {
  id: ReaderAssistantPanel;
  label: string;
  short: string;
  Icon: IconType;
  /** 没有任务时禁用并说明原因。 */
  needsJob: boolean;
  /** 在书页区右上角外面，不收进「⋯」。 */
  outside: boolean;
};

/** 2026-11-27 起面板由扩展在定义里带（ReaderExtension.panels），按扩展顺序；以前是 reader-base-panels.ts 一张表。 */
export function readerDockTabs(extensions: readonly ReaderExtension[] = BUILTIN_READER_EXTENSIONS): readonly ReaderDockTab[] {
  return extensions.flatMap((extension) => (extension.panels ?? []).map(({ id, label, short, Icon, needsJob, outside = false }) => ({ id, label, short, Icon, needsJob, outside })));
}

/** 这个面板自己定的宽度（px）；没定是 0，用分栏线拖出来的。 */
export function readerPanelWidth(panel: ReaderAssistantPanel, extensions: readonly ReaderExtension[] = BUILTIN_READER_EXTENSIONS): number {
  return extensions.flatMap((extension) => extension.panels ?? []).find(({ id }) => id === panel)?.width ?? 0;
}
