// 出题用的材料由代码切：选中的那几块，加前后各一块。块号跟着材料一起给模型，出处只认这里面的。
import type { QuizPane } from "./types.js";

export type MaterialBlock = { ref: string; page: number; text: string; heading?: boolean };

export type Material = {
  blocks: MaterialBlock[];
  /** 考的是哪几块；别的是上下文。 */
  focus: string[];
  /** 用户选的那几个字（没选是空的）。 */
  selection: string;
  pane: QuizPane;
};

/** 一次最多考这么多块（选了好几页时只取前面的）。 */
const MAX_FOCUS = 8;
/** 一块最多带这么多字（整页的表、代码）。 */
const MAX_BLOCK = 4000;
const MAX_SELECTION = 2000;

/** blocks 是整本书按阅读顺序排好的（页眉页脚去掉）。点在标题上时考它底下的两块。一块都对不上是 null。 */
export function buildMaterial(blocks: readonly MaterialBlock[], focus: readonly string[], options: { selection?: string; pane: QuizPane }): Material | null {
  const wanted = new Set(focus);
  const at = blocks.flatMap((block, index) => (wanted.has(block.ref) ? [index] : []));
  if (!at.length) return null;
  const first = at[0];
  let last = Math.min(at[at.length - 1], first + MAX_FOCUS - 1);
  if (blocks.slice(first, last + 1).every((block) => block.heading)) {
    for (let more = 0; more < 2 && blocks[last + 1] && !blocks[last + 1].heading; more += 1) last += 1;
  }
  const picked = blocks.slice(first, last + 1).filter((block) => block.text.trim());
  if (!picked.length) return null;
  return {
    blocks: blocks.slice(Math.max(0, first - 1), last + 2).filter((block) => block.text.trim()).map((block) => ({ ...block, text: block.text.trim().slice(0, MAX_BLOCK) })),
    focus: picked.map((block) => block.ref),
    selection: (options.selection ?? "").trim().slice(0, MAX_SELECTION),
    pane: options.pane,
  };
}
