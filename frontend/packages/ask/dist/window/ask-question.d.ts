import { type ReactElement } from "react";
import type { ElicitationPropertySchema } from "@agentclientprotocol/sdk";
type Choice = {
    value: string;
    label: string;
    description?: string;
};
type Answer = string | number | boolean | string[];
/** 一个字段能选的：enum、oneOf（单选），数组的 items.enum / items.anyOf（多选），布尔是 是 / 否。 */
export declare function fieldChoices(schema: ElicitationPropertySchema): {
    multiple: boolean;
    choices: Choice[];
};
/** 交回去的值按字段类型换：数字字段写的是数字，布尔字段选的是 是 / 否。 */
export declare function answerValue(schema: ElicitationPropertySchema, picked: string[], typed: string): Answer | undefined;
/** 输入框上面：agent 等着用户答的问题，一个一张卡片。 */
export declare function AskQuestions(): ReactElement | null;
export {};
