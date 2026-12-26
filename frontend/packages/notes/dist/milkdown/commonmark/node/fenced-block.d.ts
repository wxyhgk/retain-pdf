import type { Ctx, MilkdownPlugin } from '@milkdown/ctx';
import type { NodeSchema } from '@milkdown/transformer';
import type { $NodeSchema } from '@milkdown/utils';
export type FencedBlockSpec = Omit<NodeSchema, 'attrs' | 'parseMarkdown' | 'toMarkdown'>;
export type $FencedBlock<T extends string> = MilkdownPlugin[] & {
    id: T;
    type: $NodeSchema<T>['type'];
    schema: $NodeSchema<T>;
};
export declare function $fencedBlock<T extends string>(id: T, match: (language: string) => boolean, spec?: (ctx: Ctx) => FencedBlockSpec): $FencedBlock<T>;
