import { type PropsWithChildren, type ReactElement } from "react";
/** 摊开收起来的过程时，工具一行一个，不再套一层「×5」。 */
export declare const ProcessFlatContext: import("react").Context<boolean>;
/** 在原来的分组外面套一层 group-process。 */
export declare function useProcessGroupBy<Args extends readonly unknown[], Key extends string>(base: (part: never, ...rest: Args) => readonly Key[] | null): (part: unknown, ...rest: Args) => readonly (Key | "group-process")[];
export declare function ProcessGroup({ indices, children }: PropsWithChildren<{
    indices: readonly number[];
}>): ReactElement;
