type Key = Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">;
export type BoardKey = "board" | "find" | "none";
export declare function boardKey(event: Key): BoardKey;
export {};
