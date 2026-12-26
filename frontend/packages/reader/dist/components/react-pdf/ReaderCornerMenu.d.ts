import { type ReactElement } from "react";
import type { ReaderAssistantPanel } from "./reader-assistant-types.js";
export declare function ReaderCornerMenu({ active, margins, issues }: {
    active: ReaderAssistantPanel | null;
    /** 页边写不写旁注（对照、「书本」不写，margin/）：写着时胶囊不盖号码。 */
    margins?: boolean;
    /** 译文里待改的几处（没翻成、放不下……），点了在左栏列出来；没有就不写这一行。 */
    issues?: {
        count: number;
        open: () => void;
    };
}): ReactElement;
//# sourceMappingURL=ReaderCornerMenu.d.ts.map