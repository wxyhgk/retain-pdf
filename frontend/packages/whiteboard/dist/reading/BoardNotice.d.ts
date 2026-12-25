import type { ReactElement, ReactNode } from "react";
export declare function BoardNotice({ children, actions, alert }: {
    children: ReactNode;
    actions: ReadonlyArray<{
        label: string;
        onSelect: () => void;
    }>;
    alert?: boolean;
}): ReactElement;
