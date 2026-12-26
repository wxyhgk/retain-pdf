import type { AskWindowMode } from "./AskHeader.js";
export declare function useWindowLayout(onLayout?: (layout: {
    mode: AskWindowMode;
    width: number;
}) => void): {
    mode: AskWindowMode;
    width: number;
    changeMode: import("react").Dispatch<import("react").SetStateAction<AskWindowMode>>;
    resizeDock: (next: number, done: boolean) => void;
};
