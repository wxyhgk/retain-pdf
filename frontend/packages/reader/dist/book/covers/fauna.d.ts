import { type X } from "./strokes.js";
import type { Cover } from "./types.js";
type Clear = (d: () => void) => void;
export declare const pearl: (x: X, r: number, w: number) => void;
/** 蝠：两翼卷成如意，头朝上。宽约 2s。 */
export declare const bat: (x: X, s: number, w: number, clear: Clear) => void;
export declare const FAUNA_COVERS: readonly Cover[];
export {};
//# sourceMappingURL=fauna.d.ts.map