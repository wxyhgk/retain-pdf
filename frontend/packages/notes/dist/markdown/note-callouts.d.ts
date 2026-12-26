export declare const CALLOUT_LABELS: Readonly<Record<string, string>>;
export declare const CALLOUT_KINDS: string;
/** 提示块最上面那行小字：自己写的标题，没写就是种类的名字。 */
export declare const calloutLabel: (kind: string, title: string) => string;
export declare function remarkNoteCallouts(this: unknown): void;
