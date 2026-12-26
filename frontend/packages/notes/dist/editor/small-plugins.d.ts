/** 编辑器自己的几个小插件：占位文字、末尾留一行、待办打勾、表格最后一格 Tab 加行。都不搬 Crepe 的（那边是 Vue 组件）。 */
import type { MilkdownPlugin } from '@milkdown/ctx';
/** 整篇是空的时那一行提示。 */
export declare const placeholderPlugin: (text: string) => MilkdownPlugin;
export declare const smallPlugins: MilkdownPlugin[];
