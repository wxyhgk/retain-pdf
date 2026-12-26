import type { Ctx } from '@milkdown/ctx';
import type { Node, NodeType } from '@milkdown/prose/model';
import type { MarkdownNode, ParserState, SerializerState } from '@milkdown/transformer';
export interface FencedBlockClaim {
    id: string;
    match: (language: string) => boolean;
}
export declare const fencedBlocksCtx: import("@milkdown/utils").$Ctx<FencedBlockClaim[], "fencedBlocks">;
export declare function fencedNodeOf(ctx: Ctx, language: string): string;
export declare const fenceAttrs: {
    readonly language: {
        readonly default: '';
        readonly validate: 'string';
    };
    readonly meta: {
        readonly default: '';
        readonly validate: 'string';
    };
    readonly fence: {
        readonly default: '';
        readonly validate: 'string';
    };
};
export declare function fenceToDOM(node: Node): Record<string, string>;
export declare function fenceFromDOM(dom: HTMLElement): {
    language: string;
    meta: string;
    fence: string;
};
export declare function readFence(state: ParserState, node: MarkdownNode, type: NodeType): void;
export declare function writeFence(state: SerializerState, node: Node): void;
