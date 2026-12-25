import type { BoardScript } from "./types.js";
export declare function lessonPrompt({ text, page, title }: {
    text: string;
    page: number;
    title?: string;
}): string;
/** 从回答里取脚本：可能包在 ```json 里，前后可能有话。取不出、一步能画的都没有就抛错，message 是给用户看的。 */
export declare function parseLesson(answer: string): BoardScript;
