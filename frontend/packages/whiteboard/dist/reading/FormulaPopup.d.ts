import type { ReactElement } from "react";
export declare function FormulaPopup({ value, error, left, top, onChange, onDone }: {
    value: string;
    error: string;
    left: number;
    top: number;
    onChange: (tex: string) => void;
    onDone: () => void;
}): ReactElement;
