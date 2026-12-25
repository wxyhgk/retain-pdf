import type { AskConfigOption, AskSession } from "../contract.js";
/** agent 给的设置项 → 窗口用的。认不出的项跳过。 */
export declare function normalizeConfigOptions(raw: unknown): AskConfigOption[];
/** 用户想要的值（窗口记的，换会话以后再设一次）里，和 agent 现在的不一样、又是 agent 认的那些。 */
export declare function pendingConfig(options: readonly AskConfigOption[], desired: Readonly<Record<string, string | boolean>>): [string, string | boolean][];
/** 这项设置是不是开会话时定的（改了要重开会话）。 */
export declare function needsReopen(session: AskSession, configId: string): boolean;
/** 新会话开好以后，把用户选过的设置再设一次（开会话时就定了的不用；设不上就用 agent 现在的）；返回设完的整份设置项。 */
export declare function applyDesiredConfig(session: AskSession, desired: Readonly<Record<string, string | boolean>>): Promise<AskConfigOption[]>;
