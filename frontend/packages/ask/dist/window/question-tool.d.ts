import { type ReactElement } from "react";
export type ToolQuestion = {
    header?: string;
    question: string;
    multiple?: boolean;
    options: {
        label: string;
        description?: string;
    }[];
};
/** 从工具入参认出问题；不是这种工具返回 null。 */
export declare function toolQuestions(args: unknown, argsText?: string): ToolQuestion[] | null;
/** 点了一个选项替用户发的那句：一个问题就是选项本身，几个问题写明答的是哪一个。 */
export declare function questionReply(questions: readonly ToolQuestion[], index: number, label: string): string;
/** 「AI 想问你」：answered 是工具结果里已经答了的（「User has answered…」），这时只写答案、不再给按钮。 */
export declare function QuestionToolCard({ questions, output }: {
    questions: readonly ToolQuestion[];
    output: string;
}): ReactElement;
