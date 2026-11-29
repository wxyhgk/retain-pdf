import type { ReactElement } from "react";
import type { AskEdit } from "../acp/parts.js";
export type DiffOp = {
    type: "eq" | "del" | "ins";
    text: string;
};
/** 旧、新两段去掉两头一样的：前缀、旧的中间、新的中间、后缀（按字算，不切开代理对）。 */
export declare function splitChange(oldText: string, newText: string): {
    prefix: string;
    removed: string;
    added: string;
    suffix: string;
};
/**
 * 逐字比对（最长公共子序列）：一段译文里零散改了几个字时只标那几个字（2026-11-29：只去两头会把中间一整段都标成改了）。
 * 夹在两处改动中间只一个字一样的并进改动，免得碎成一字一截。太长的退回只去两头。
 */
export declare function diffChars(oldText: string, newText: string): DiffOp[];
/** 一处改动：原来（改掉的字划掉）、改成（加上的字标出来）。 */
export declare function EditDiff({ edits }: {
    edits: readonly AskEdit[];
}): ReactElement;
export type EditChoice = {
    optionId: string;
    kind: string;
    name: string;
};
/** 等用户点的确认卡片：标题、改了什么、按钮（允许一次是主按钮，「以后都不用问」次之，不改最轻）。 */
export declare function EditConfirm({ title, edits, options, onChoose }: {
    title: string;
    edits: readonly AskEdit[];
    options: readonly EditChoice[];
    onChoose: (optionId: string) => void;
}): ReactElement;
