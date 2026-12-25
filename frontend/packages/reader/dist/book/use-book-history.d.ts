type Step = {
    undo: () => unknown;
    redo: () => unknown;
};
export type BookHistory = {
    push: (step: Step) => void;
    undo: () => void;
    redo: () => void;
    canUndo: boolean;
    canRedo: boolean;
};
export declare function useBookHistory(on: boolean, scope: string): BookHistory;
export {};
//# sourceMappingURL=use-book-history.d.ts.map