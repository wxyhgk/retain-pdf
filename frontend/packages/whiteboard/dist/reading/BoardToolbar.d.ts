import { type ReactElement } from "react";
export type BoardTool = "selection" | "hand" | "freedraw" | "rectangle" | "ellipse" | "arrow" | "text" | "eraser";
export type BoardToolbarProps = {
    tool: string;
    ink: string;
    canUndo: boolean;
    canRedo: boolean;
    empty: boolean;
    /** 从书上截一块；why 是现在不能截的原因。 */
    crop?: {
        onCrop: () => void;
        why?: string;
    };
    onTool: (tool: BoardTool) => void;
    onInk: (color: string) => void;
    onFormula: () => void;
    onUndo: () => void;
    onRedo: () => void;
    onFit: () => void;
    onExport: () => void;
};
export declare const BoardToolbar: import("react").MemoExoticComponent<({ tool, ink, canUndo, canRedo, empty, crop, onTool, onInk, onFormula, onUndo, onRedo, onFit, onExport }: BoardToolbarProps) => ReactElement>;
