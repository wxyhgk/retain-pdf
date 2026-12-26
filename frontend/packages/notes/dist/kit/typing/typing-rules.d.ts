/**
 * The Markdown shortcuts as a Chinese input method types them (as SiYuan
 * takes them), so they need no switch to English: `》` at the start of a line
 * is a quote, `【】` a to-do, `···` (the backtick key) a code block.
 */
export declare const fullWidthRules: import("@milkdown/utils").$Prose;
/**
 * What an input rule makes of what is typed is a step of its own to undo: ⌘Z
 * after `# ` and a heading typed fast takes back the heading's text, then the
 * heading, then the `#`, not all of them at once (they are less than half a
 * second apart, which joins them).
 */
export declare const ruleStepApart: import("@milkdown/utils").$Prose;
export declare const typingRulePlugins: import("@milkdown/utils").$Prose[];
