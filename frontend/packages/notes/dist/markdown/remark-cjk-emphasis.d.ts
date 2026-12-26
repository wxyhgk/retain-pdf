/**
 * `**粗体**` and `*斜体*` next to Chinese punctuation, as a writer means them: `**公制（mm）**微观` is bold, which
 * CommonMark's rule for where emphasis may end leaves as stars; and written back so, not as `**公制（mm）**&#x5FAE;观`
 * (remark-cjk-friendly, both ways).
 *
 * Its writing takes every paragraph and heading to have `children`; the editor's (Milkdown) gives an empty one none,
 * which it then could not write. Here one without is written as one with none.
 */
export default function remarkCjkEmphasis(this: unknown): void;
