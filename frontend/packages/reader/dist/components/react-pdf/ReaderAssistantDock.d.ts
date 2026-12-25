import type { ReactElement } from "react";
import { type ReaderDockTab } from "./reader-dock-tabs.js";
import type { ReaderAssistantPanel } from "./reader-assistant-types.js";
export type { ReaderAssistantPanel } from "./reader-assistant-types.js";
export type ReaderAssistantDockProps = {
    active: ReaderAssistantPanel | null;
    /** 角标条数。0 / 缺省不画 —— 「0 条」比不画更让人以为坏了。
     *
     * 但**行本身永远在**：条数为 0 恰恰是最需要入口的时候（用户根本不知道有
     * AI 批注这回事）。tab 清单来自 readerDockTabs()，它连条数都拿不到，
     * 所以「按条数把 tab 藏掉」在这里写不出来。
     */
    badges?: Partial<Record<ReaderAssistantPanel, number>>;
    /** 无 job 时为 true；缺省从 reader context 取 controller.sourceOnly */
    sourceOnly?: boolean;
    /** 缺省时从 reader context 的 assistant actions 取 */
    onSelect?: (panel: ReaderAssistantPanel) => void;
    onClose?: () => void;
};
/** 顶栏托盘里的面板按钮（图标 + 名字；窄屏只剩图标，名字在悬停里）：点了开、再点收；没有任务时禁用并说明原因。
 *  2026-11-20 以前宽屏也只有图标，不悬停看不出是「Markdown」。 */
export declare function ReaderPanelToggles(props: Pick<ReaderAssistantDockProps, "active" | "sourceOnly" | "onSelect" | "onClose"> & {
    /** 只画这几个（底栏工具里按扩展分开排）；不给是全部。 */
    tabs?: readonly ReaderDockTab[];
    /** 图标后面写名字（在「⋯」里一行一个），用不了的原因写在名字底下。 */
    named?: boolean;
}): ReactElement;
/** 面板开着时顶上的 tab 条和关闭；关着时什么都不画（按钮在顶栏托盘里，见 ReaderPanelToggles）。 */
export declare function ReaderAssistantDock(props: ReaderAssistantDockProps): ReactElement | null;
//# sourceMappingURL=ReaderAssistantDock.d.ts.map