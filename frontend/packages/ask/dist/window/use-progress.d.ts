export type AskProgress = {
    running: boolean;
    /** 最后那条回答没答成（连不上、断线）。 */
    failed: boolean;
    /** 最后问的那句；还没问过是空的。 */
    question: string;
    /** 输入框里写着、还没发的。 */
    draft: string;
};
type ThreadLike = {
    subscribe: (listener: () => void) => () => void;
    getState: () => {
        isRunning: boolean;
        messages: readonly unknown[];
    };
    composer: {
        subscribe: (listener: () => void) => () => void;
        getState: () => {
            text: string;
        };
    };
};
/** 最后一问的字（开头引用的那段不算）。 */
export declare function lastQuestion(messages: readonly unknown[]): string;
export declare function useProgress(thread: ThreadLike, onProgress: ((progress: AskProgress) => void) | undefined): void;
export {};
