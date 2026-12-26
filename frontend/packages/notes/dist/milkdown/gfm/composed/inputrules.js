import { strikethroughInputRule } from '../mark/index.js';
import { insertTableInputRule, wrapInTaskListInputRule } from '../node/index.js';
/// @internal
export const inputRules = [
    insertTableInputRule,
    wrapInTaskListInputRule,
];
export const markInputRules = [strikethroughInputRule];
