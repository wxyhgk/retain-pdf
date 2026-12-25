/** 窄屏面板铺满书页（和 assistant-dock.css 的断点一致）：开着白板时看不到书，也就截不到、跳过去要先收起面板。 */
export const boardCoversPage = (): boolean => globalThis.matchMedia?.("(max-width: 899px)").matches ?? false;
