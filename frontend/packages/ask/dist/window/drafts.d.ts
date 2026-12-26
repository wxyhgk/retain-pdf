export declare function loadDraft(id: string): string;
export declare function saveDraft(id: string, text: string, now?: number): void;
type ComposerLike = {
    subscribe: (listener: () => void) => () => void;
    getState: () => {
        text: string;
    };
    setText: (text: string) => void;
};
/** 打开时放回输入框（已经写着字就不动），之后跟着记；id 不给就不记。 */
export declare function keepDraft(composer: ComposerLike, id: string, page?: Pick<EventTarget, "addEventListener" | "removeEventListener">): () => void;
export declare function useDraft(composer: ComposerLike, id: string | undefined): void;
export {};
