import type { ReaderPageLayer } from "../extensions/registry.js";
export declare function PageRibbon({ page, onRemove }: {
    page: number;
    onRemove: (page: number) => void;
}): import("react").JSX.Element;
/** `single`：眼前只有一栏；对照时只挂在译文那一栏，两边不各挂一条。 */
export declare function useRibbonLayer(scope: string, single: boolean): ReaderPageLayer | null;
//# sourceMappingURL=PageRibbon.d.ts.map