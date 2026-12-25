export type MiddleDrag = {
    /** 从按下那一处算起走了多远（像素）。 */
    move: (dx: number, dy: number) => void;
    /** 拖着时鼠标的样子。 */
    cursor: string;
};
/** begin：按下时问一次能不能拖，不能就返回 null。返回的函数用来撤掉。 */
export declare function middleDrag(host: HTMLElement, begin: (target: Element) => MiddleDrag | null): () => void;
//# sourceMappingURL=middle-drag.d.ts.map