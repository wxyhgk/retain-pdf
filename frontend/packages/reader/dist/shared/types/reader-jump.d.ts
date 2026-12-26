export type JumpSource = "目录" | "搜索" | "书签" | "批注" | "复习" | "待改" | "引用" | "文献" | "页码" | "提问" | "笔记" | "出处" | "白板" | "尺子" | "去过" | "跳转";
/** 足迹里的一处：第几页、页内多深（0–1）、什么时候、从哪儿跳来的（「跳走前」是跳之前读到的地方）。 */
export type JumpPlace = {
    page: number;
    fraction: number;
    at: number;
    source: JumpSource | "跳走前";
};
//# sourceMappingURL=reader-jump.d.ts.map