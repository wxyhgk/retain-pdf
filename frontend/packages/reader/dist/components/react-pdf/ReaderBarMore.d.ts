import { type ComponentProps, type ReactElement, type ReactNode } from "react";
import { Button } from "@retainpdf/ui";
export declare function ReaderBarMore({ children }: {
    children: (close: () => void) => ReactNode;
}): ReactElement;
/** 栏里的一颗按钮：在栏上只有图标；在「更多」里（name 给了）是一行，图标后面写名字，灰着的在名字底下写原因（触屏没有悬停）。 */
export declare function ReaderBarItem({ name, note, children, className, ...button }: {
    name?: string;
    note?: string;
} & ComponentProps<typeof Button>): ReactElement;
//# sourceMappingURL=ReaderBarMore.d.ts.map