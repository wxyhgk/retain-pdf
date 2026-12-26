export type SidePins = {
    toc: boolean;
    notes: boolean;
};
export declare function loadSidePins(): SidePins;
export declare function useSidePins(): {
    notes: boolean;
    setNotes: (notes: boolean) => void;
    tocAt: (wide: boolean) => {
        pinned: boolean;
        set: (toc: boolean) => void;
    };
};
//# sourceMappingURL=use-side-pins.d.ts.map