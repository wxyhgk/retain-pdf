import { type ReactElement } from "react";
type PanelProps = {
    open: boolean;
    onClose: () => void;
};
/** 一本书一份：换书时旧的整份卸掉，写到一半的批注收尾时用的还是旧书的存法。不分开的话它会先拿到新书的，存到新书上。 */
export declare function ReaderAnnotationsPanel(props: PanelProps): ReactElement;
export {};
//# sourceMappingURL=AnnotationsPanel.d.ts.map