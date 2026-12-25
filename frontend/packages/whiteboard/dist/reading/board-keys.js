/** 工具条上有的工具。 */
const TOOL_KEYS = new Set(["v", "h", "p", "r", "o", "a", "t", "e"]);
const EDIT_KEYS = new Set(["Delete", "Backspace", "Enter", "Escape", " ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Shift", "Alt", "Meta", "Control"]);
/** 配 ⌘/Ctrl：全选、复制、剪切、粘贴、撤销、重做、再来一份、编组、上下层、缩放。 */
const COMMAND_KEYS = new Set(["a", "c", "x", "v", "z", "y", "d", "g", "[", "]", "{", "}", "+", "=", "-", "_", "0"]);
export function boardKey(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (event.metaKey || event.ctrlKey) {
        if (key === "f" && !event.altKey && !event.shiftKey)
            return "find";
        return !event.altKey && (COMMAND_KEYS.has(key) || EDIT_KEYS.has(key)) ? "board" : "none";
    }
    if (EDIT_KEYS.has(key))
        return "board";
    return !event.altKey && !event.shiftKey && TOOL_KEYS.has(key) ? "board" : "none";
}
