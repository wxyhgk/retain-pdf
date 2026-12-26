import type { Node } from '@milkdown/transformer';
type Positioned = Node & {
    value?: string;
    children?: Positioned[];
    position?: {
        start: {
            offset?: number;
        };
        end: {
            offset?: number;
        };
    };
};
export declare function minimizeEscapes(block: string, parse: (markdown: string) => Positioned): string;
export declare const remarkMinimalEscape: import("@milkdown/utils").$Remark<"remarkMinimalEscape", unknown>;
export {};
