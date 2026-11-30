// 演示模式的样例书（2026-11-30 从 live-translation.ts 拆出）：4 页英文原文、每段的位置和中文译文。
// 实时译文（live-translation.ts）和翻译过程直播（translation-trace.ts）都用这一份，两边对得上。

export const PAGE_WIDTH = 595;
export const PAGE_HEIGHT = 842;
export const MARGIN_X = 72;
const LINE_CHARS = 82;
const BODY_SIZE = 11;
export const BODY_LEADING = 15;
const TITLE_SIZE = 18;

type SampleBlock = { kind: "title" | "text"; source: string; translated: string };

export const SAMPLE_PAGES: readonly (readonly SampleBlock[])[] = [
  [
    { kind: "title", source: "1 Reading Documents Across Languages", translated: "1 跨语言阅读文档" },
    {
      kind: "text",
      source: "Scientific papers are written in a small number of languages, yet they are read all over the world. A reader who meets an unfamiliar language has to choose between a slow, careful reading and a fast machine translation that often loses the layout of the page.",
      translated: "科学论文只用少数几种语言写成，却在世界各地被阅读。遇到不熟悉的语言时，读者只能在缓慢细读和快速机器翻译之间二选一，而后者往往会丢掉页面原本的版式。",
    },
    {
      kind: "text",
      source: "This sample shows a translation that keeps every paragraph in its original place. Formulas, figures and page numbers stay where the author put them, so the translated page can be compared with the source line by line.",
      translated: "这个样例展示的译文让每一段都留在原来的位置。公式、图和页码都在作者放的地方，所以译文页可以和原文逐行对照。",
    },
    {
      kind: "text",
      source: "While the book is still being translated, finished pages appear one at a time on top of the source, and the reader can start reading long before the whole document is done.",
      translated: "书还在翻译时，译好的页会一页一页叠到原文上，读者不用等整份文档完成就可以开始读。",
    },
  ],
  [
    { kind: "title", source: "2 How the Pages Are Processed", translated: "2 页面是怎样处理的" },
    {
      kind: "text",
      source: "Each page is first recognised into blocks of text, titles, tables and formulas. The blocks keep their positions on the page, which is what allows the translation to be placed back exactly where the source text was.",
      translated: "每一页先被识别成正文、标题、表格和公式这些块。块保留着在页面上的位置，译文才能准确地放回原文所在的地方。",
    },
    {
      kind: "text",
      source: "Pages are translated in parallel, so they do not always finish in order. A later page may be ready before an earlier one, and the reader shows each page as soon as its translation is committed.",
      translated: "各页是并行翻译的，不一定按顺序完成。后面的页可能比前面的先好，阅读页在每一页译文提交后马上显示。",
    },
    {
      kind: "text",
      source: "If a page has not been translated yet, the source stays visible and a short note says that the translation will appear there automatically.",
      translated: "还没翻到的页继续显示原文，页上有一句提示，说明译文好了会自动出现。",
    },
  ],
  [
    { kind: "title", source: "3 Checking the Result", translated: "3 检查结果" },
    {
      kind: "text",
      source: "When the whole book is finished, the final translated PDF replaces the live overlay. The reader can then switch to the side-by-side view and compare the source with the finished translation.",
      translated: "整本书翻完后，最终的译文 PDF 会取代实时叠加。这时可以切到左右对照，把原文和完成的译文放在一起看。",
    },
    {
      kind: "text",
      source: "Terms that appear many times are kept consistent across the book. A glossary can be supplied in advance, and the translator follows it for names, units and technical words.",
      translated: "反复出现的术语在全书保持一致。可以事先提供术语表，翻译时人名、单位和专业词都按它来。",
    },
  ],
  [
    { kind: "title", source: "4 Limitations", translated: "4 局限" },
    {
      kind: "text",
      source: "Scanned pages with poor contrast are harder to recognise, and complex tables may need to be checked by hand. Very long formulas are kept in their original form when they cannot be translated safely.",
      translated: "对比度差的扫描页更难识别，复杂的表格可能要人工检查。很长的公式在没法安全翻译时保留原样。",
    },
    {
      kind: "text",
      source: "None of these steps change the source file. The original PDF is always available next to the translation, and every page can be read in either language at any time.",
      translated: "这些步骤都不会改动源文件。原始 PDF 一直在译文旁边，每一页随时都可以用两种语言读。",
    },
  ],
];

function wrap(text: string, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if (line && `${line} ${word}`.length > width) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export type PlacedBlock = SampleBlock & { itemId: string; lines: string[]; size: number; top: number; bottom: number };

/** 每页的块排在哪：PDF 和版面用同一份位置，叠层才对得上原文。 */
export function placePage(pageIdx: number): PlacedBlock[] {
  let top = 80;
  return SAMPLE_PAGES[pageIdx].map((block, blockIdx) => {
    const size = block.kind === "title" ? TITLE_SIZE : BODY_SIZE;
    const leading = block.kind === "title" ? 24 : BODY_LEADING;
    const lines = block.kind === "title" ? [block.source] : wrap(block.source, LINE_CHARS);
    const placed = {
      ...block,
      itemId: `mock-live-p${pageIdx}-b${blockIdx}`,
      lines,
      size,
      top,
      bottom: top + lines.length * leading + 4,
    };
    top = placed.bottom + (block.kind === "title" ? 14 : 20);
    return placed;
  });
}


/** 演示的每一页有哪几段（翻译过程直播的演示脚本用）。 */
export function mockLiveSampleBlocks(): { pageIdx: number; itemId: string; kind: string; source: string; translated: string }[][] {
  return SAMPLE_PAGES.map((_, pageIdx) => placePage(pageIdx).map((block) => ({
    pageIdx,
    itemId: block.itemId,
    kind: block.kind,
    source: block.source,
    translated: block.translated,
  })));
}
