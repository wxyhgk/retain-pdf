/** 写在页边的提问（2026-12-26，「不弹窗，问的那句写在哪儿，回答就写在哪儿」）：阅读页把它画进书页外面的旁注那一列。
 * 和右边那一栏是同一个对话、同一个 runtime，这里只画眼前这几问（从 start 起）：问的那句加粗、回答是印书的宋体，
 * 底下一条线是输入框，接着问就写在那条线上。思考、用过的工具不画，要用户点头的、agent 反问的照旧画卡片。
 * 想看全的（思考、工具、用量、以前的对话）「展开到右边」。
 */
import { type ReactElement, type ReactNode, type Ref, type RefObject } from "react";
export type AskMarginPlace = {
    /** 画进哪儿；null 是这会儿没地方画（那一页滚远了、收起来了），会话照旧开着。 */
    host: HTMLElement | null;
    /** 换了就是另起一处：从下一问起画，前面的不画。 */
    serial: number;
    /** 「展开到右边」：宿主把 margin 去掉，同一个对话就画回右边那一栏。 */
    onExpand: () => void;
};
/** 从哪儿起：after 那条以后的（null 是从头）；那条没有了（改过、作废了）就从第 count 条起。按编号认，前面再读进来更早的也不会错。 */
export type AskMarginStart = {
    after: string | null;
    count: number;
};
type ThreadLike = {
    getState: () => {
        messages: readonly {
            id: string;
        }[];
    };
};
/** 这一处从哪条消息以后起；serial 是 null（不在页边）时照旧记着。opening：刚打开窗口时对话到哪儿了（那时 runtime 里可能还没有）。 */
export declare function useMarginStart(thread: ThreadLike, serial: number | null, opening: AskMarginStart): AskMarginStart;
/** 现在是第几条起。 */
export declare function marginFrom({ after, count }: AskMarginStart, messages: readonly {
    id: string;
}[]): number;
export declare function MarginThread({ start, serial, focused, onExpand, children, ref }: {
    start: AskMarginStart;
    serial: number;
    /** 光标放进来过的是哪一处：只在刚开始问的那一下放，滚远了再滚回来重画时不抢。 */
    focused: RefObject<number>;
    onExpand: () => void;
    /** 装 agent、连不上这类要说一声的。 */
    children?: ReactNode;
    ref: Ref<HTMLDivElement>;
}): ReactElement;
export {};
