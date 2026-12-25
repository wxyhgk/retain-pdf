import { type ReactElement } from "react";
import type { ReaderLineProps } from "./ReaderLine.js";
export declare function ReaderCorners({ wide, title, contents, ...props }: ReaderLineProps & {
    /** 书页两边空着：一直在，左边写目录。 */
    wide: boolean;
    /** 书名，写在目录上面。 */
    title: string;
    /** 目录已经固定成一栏时不再写一份。 */
    contents: boolean;
}): ReactElement;
//# sourceMappingURL=ReaderCorners.d.ts.map