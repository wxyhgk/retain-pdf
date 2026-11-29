import { type ReactElement } from "react";
export declare function useSwitchNote(): {
    note: {
        name: string;
        serial: number;
    } | null;
    show: (name: string) => void;
};
export declare function SwitchNote({ note, carried }: {
    note: {
        name: string;
        serial: number;
    } | null;
    carried: boolean;
}): ReactElement | null;
