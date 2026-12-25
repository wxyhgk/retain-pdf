import { type ReactElement } from "react";
import type { ReaderAskPort } from "../contracts/ask.js";
import type { BoardInbox } from "./board-inbox.js";
export type WhiteboardPanelProps = {
    open: boolean;
    onClose: () => void;
    inbox: BoardInbox;
    askPort: ReaderAskPort | null;
    crop: {
        onCrop: () => void;
        why?: string;
    };
    /** 没存上的原因（关着面板时由扩展浮一句）；存上了是空的。 */
    onUnsaved: (problem: string) => void;
};
/** 一本书一份：换书时旧的整份卸掉，没存完的还是存到旧书上。 */
export declare function ReaderWhiteboardPanel(props: WhiteboardPanelProps): ReactElement;
//# sourceMappingURL=ReaderWhiteboardPanel.d.ts.map