/**
 * 输入框那一行的两颗按钮各自的弹窗（2026-11-29 用户：下拉「非常乱，应该做成弹窗的形式，然后用滑动的窗口」；
 * 又说 agent 和模型「得分成两栏」、思考强度也单独一栏——输入框底下是「+、图片、ACP、模型、思考」）。
 *
 * 都是从按钮正上方长出来的弹窗（SlideDialog），能两页左右滑：左上角「返回」或 Esc 滑回第一页；第一页上 Esc 关弹窗。
 * - ACP 按钮（AgentDialog）：按钮只有图标；第一页能用的 agent（点了就换），「更多 agent」一行滑进去看没装的、点了给安装命令。
 * - 模型按钮（ModelDialog）：一页模型列表（多了有搜索），选了就关。
 * 思考强度又单独一颗按钮（thinking-dial.tsx，2026-11-29 用户：「思考强度也单独搞一栏」）。
 */
import { type ReactElement, type ReactNode } from "react";
import type { AskConfigOption } from "../contract.js";
import { type AskAgentsState } from "./agent-row.js";
/** 输入框那一行的按钮：图标、名字（ACP 按钮没有）、下拉箭头。 */
type TriggerProps = {
    kind: "agent" | "model";
    icon?: ReactNode;
    label: string;
    title: string;
};
/** ACP 按钮：现在是哪个 agent；点开换 agent、看没装的。能用的不止一个、或者有没装的才画。 */
export declare function AgentDialog({ who }: {
    who: AskAgentsState;
}): ReactElement | null;
/** 模型多（8 个以上）时第一页有搜索框：名字、值、组名里有就留下。 */
export declare function filterModels(model: AskConfigOption, query: string): AskConfigOption["options"];
export type ModelDialogProps = {
    trigger: Omit<TriggerProps, "kind">;
    model: AskConfigOption | null;
    setModel: (value: string) => void;
};
/** 模型按钮：现在的模型；点开选模型，选了就关（思考强度是旁边单独的按钮，thinking-dial.tsx）。agent 不给模型时不画。 */
export declare function ModelDialog({ trigger, model, setModel }: ModelDialogProps): ReactElement | null;
export {};
