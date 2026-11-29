/**
 * 输入框那一行的思考按钮（2026-11-29 用户：「思考强度也单独搞一栏，点击后可以从下往上拉」「减少文字，多用动效」）。
 *
 * 按钮只有一个脑子图标和一排小格（几档就几格，开到哪档亮到哪格，颜色按档位位置 effortColor），不写字；档位名、说明在悬停里。
 * - 几档的：点开在按钮正上方弹出竖着的胶囊滑块（EffortSlider orientation="vertical"），从下往上拉越想越深，松手弹到最近一档；
 *   弹层从按钮那里长出来（transform-origin 在底下）。
 * - 只能开 / 关的（Qwen3、DeepSeek 这类）：点一下就换，不弹东西；换的时候图标弹一下、小格亮起来或灭掉。
 */
import { type ReactElement } from "react";
import type { AskConfigOption } from "../contract.js";
export type ThinkingButtonProps = {
    thought: AskConfigOption;
    set: (configId: string, value: string) => void;
    /** 第几档（共几档）是什么颜色。 */
    colorAt: (index: number, count: number) => string;
    /** 档位显示的名字。 */
    nameOf: (choice: {
        value: string;
        name?: string;
    }) => string;
};
export declare function ThinkingButton({ thought, set, colorAt, nameOf }: ThinkingButtonProps): ReactElement;
