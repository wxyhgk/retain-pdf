export type FormulaEditorProps = {
    value: string;
    onChange: (value: string) => void;
    /** Esc、⌘/Ctrl+回车：写完了。 */
    onDone?: () => void;
    autoFocus?: boolean;
    placeholder?: string;
};
/** 预览画什么：能画对就画；正在打命令、写错了，都留着上一次画对的。 */
export declare function previewOf(rendered: {
    html?: string;
} | null, typingCommand: boolean, lastGood: string): string;
export declare function FormulaEditor({ value, onChange, onDone, autoFocus, placeholder }: FormulaEditorProps): import("react").JSX.Element;
