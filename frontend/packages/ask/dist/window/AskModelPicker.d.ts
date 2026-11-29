/** 输入框那一行（Thread 的 ComposerExtra 插槽）：ACP、模型、思考三颗按钮（2026-11-29 从 assistant-ui 的 ModelSelector 下拉拆开）。
 * ACP、模型各点开一个居中的弹窗（answerer-dialog.tsx）；思考按钮点开从下往上拉的竖滑块（thinking-dial.tsx，仿 Claude 桌面版的
 * 胶囊滑块，../ui/elements/effort-slider.tsx），只有开 / 关的点一下就换。别的设置项（模式、快速……）收在「更多」里。
 * 思考强度的颜色还染输入框和周围、模型厂商的标志做聊天背景的水印（AskWindow）。
 * 数据是 ACP 的 configOptions（agent 开会话时给，见 ../acp/config.ts）和宿主列出的 agent。
 * 档位名、说明照 agent 报的（档位个数按模型真实能力，2026-11-27 后端 feat/ask-thinking-levels）。
 */
import { type ReactElement } from "react";
import type { AskConfigOption } from "../contract.js";
export type AskConfigState = {
    options: readonly AskConfigOption[];
    set: (configId: string, value: string | boolean) => void;
};
export declare const AskConfigContext: import("react").Context<AskConfigState>;
/** 设置项分三类：模型、思考强度、其余。 */
export declare function splitConfig(options: readonly AskConfigOption[]): {
    model: AskConfigOption;
    thought: AskConfigOption;
    rest: AskConfigOption[];
};
/** 档位显示的名字：照 agent 报的（自带 agent 2026-11-27 起报中文：不思考 / 思考 / 极浅 / 浅 / 中 / 深 / 很深 / 最深）；没名字写值。
 * 以前名字就是值时前端换中文，后端给了名字以后删掉（feat/ask-thinking-levels）。 */
export declare function levelName(choice: {
    value: string;
    name?: string;
}): string;
/**
 * 思考强度的颜色：不认档位的值，只看它在 agent 给的列表里排第几（agent 按从弱到强排）。
 * 第一档是灰的；往后从绿（--ok）过渡到橙（--warn）再到红（--danger），agent 给几档就分几段。
 */
export declare function effortColor(index: number, count: number): string;
/** 当前思考强度的颜色（按它在 agent 列表里的位置）；没有思考强度这一项是 null。第一档（index 0）算「没开」。 */
export declare function currentEffort(options: readonly AskConfigOption[]): {
    color: string;
    on: boolean;
} | null;
/** 当前模型的厂商（水印用）；没有模型这一项是空串。 */
export declare function currentModelBrand(options: readonly AskConfigOption[]): string;
/**
 * 输入框那一行（「+」、图片之后）：ACP 按钮选 agent、模型按钮选模型（各点开一个弹窗，answerer-dialog.tsx）、思考按钮调思考强度
 * （点开从下往上拉，thinking-dial.tsx）。2026-11-29 用户：「得分成两栏」「思考强度也单独搞一栏」「减少文字，多用动效」；
 * 以前一颗「谁来答」按钮里 agent、模型、思考全在一个下拉里。别的设置项（模式……）照旧收在「更多」里。
 * ACP 按钮只在能换 agent 时画；模型按钮在 agent 给了模型时画；思考按钮在给了思考强度时画。
 */
export declare function AskAgentSettings(): ReactElement | null;
