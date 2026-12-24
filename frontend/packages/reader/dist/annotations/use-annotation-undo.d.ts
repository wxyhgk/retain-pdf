/** 放回一样东西；没成要抛错，再叫一次从没成的地方接着来。 */
type Restore = () => Promise<void>;
export type RemovedAnnotations = {
    label: string;
    restores: readonly Restore[];
    failure: string;
    serial: number;
};
export declare function useAnnotationUndo(resetKey: string): {
    removed: RemovedAnnotations;
    offerUndo: (label: string, restore: Restore) => void;
    undo: () => void;
};
export {};
//# sourceMappingURL=use-annotation-undo.d.ts.map