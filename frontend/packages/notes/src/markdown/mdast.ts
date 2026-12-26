/**
 * 搬来的 remark 插件原来是没有类型的 .mjs，这里给它们一份够用的宽类型：节点就是带 `type` 的对象，
 * `this` 是 unified 的处理器（只用到它的 `data()`）。
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
export type MdNode = {
	type: string;
	value?: string;
	children?: MdNode[];
	position?: { start: MdPoint; end: MdPoint };
	data?: Record<string, any>;
	[key: string]: any;
};
export type MdPoint = { line: number; column: number; offset?: number };

export type RemarkData = { micromarkExtensions?: unknown[]; fromMarkdownExtensions?: unknown[]; toMarkdownExtensions?: any[] };

/** 写回 Markdown 时 mdast-util-to-markdown 交给处理函数的那几样。 */
export type WriteState = Record<string, any>;
export type WriteInfo = Record<string, any>;

/** 插件用的 `this.data()`。 */
export function remarkData(processor: unknown): RemarkData {
	return (processor as { data(): RemarkData }).data();
}
