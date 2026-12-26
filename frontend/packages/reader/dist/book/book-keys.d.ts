export type BookKey = {
    dir: 1 | -1;
    turn: boolean;
    far: boolean;
};
export declare function bookKey({ key, shiftKey, metaKey, ctrlKey, altKey }: Pick<KeyboardEvent, "key" | "shiftKey" | "metaKey" | "ctrlKey" | "altKey">): BookKey | null;
//# sourceMappingURL=book-keys.d.ts.map