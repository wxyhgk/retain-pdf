import { type RefObject } from "react";
export declare function isRailTight(gutter: number, pageWidth: number, railWidth: number, notes?: boolean): boolean;
/** changes：会让书页变宽变窄的东西（缩放、换模式）变了就再量。notes：这会儿页边写着旁注。 */
export declare function useRailRoom(rail: RefObject<HTMLElement | null>, changes: string, notes?: boolean): boolean;
//# sourceMappingURL=use-rail-room.d.ts.map