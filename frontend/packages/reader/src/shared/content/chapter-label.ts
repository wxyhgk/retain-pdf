// 章节书签上写什么：章号写在小签上，剩下的是章名。「3 长程相互作用」「第三章 水」「Chapter 3」「附录 A」「IV. Results」都认。
// 都是纯函数。

const DIGITS = "零一二三四五六七八九";

/** 一到九十九的中文数字；认不出返回空。 */
function chineseNumber(text: string): string {
  const parts = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(text);
  if (!parts || !text) return "";
  const [, tens, ten, ones] = parts;
  if (!ten) return tens && !ones ? String(DIGITS.indexOf(tens)) : "";
  return String((tens ? DIGITS.indexOf(tens) : 1) * 10 + (ones ? DIGITS.indexOf(ones) : 0));
}

const PATTERNS = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u,
];

/** 标题拆成章号和章名；没写章号的章号是空。小节（3.1）不当章号。 */
export function splitChapterTitle(title: string): { number: string; name: string } {
  const text = title.trim();
  for (const pattern of PATTERNS) {
    const found = pattern.exec(text);
    if (!found) continue;
    const raw = found[1]!;
    const number = /^[一二三四五六七八九十]/u.test(raw) ? chineseNumber(raw) : raw.toUpperCase();
    if (number) return { number, name: text.slice(found[0].length).trim() };
  }
  return { number: "", name: text };
}

export type ChapterLabel = { mark: string; name: string };

/**
 * 每一章的小签上写什么。书里有章号写章号，夹在里面没章号的（摘要、参考文献）写头一个字；
 * 一章都没有章号的，按次序写 1、2、3。
 */
export function chapterLabels(titles: readonly string[]): ChapterLabel[] {
  const split = titles.map(splitChapterTitle);
  const numbered = split.some(({ number }) => number);
  return split.map(({ number, name }, index) => ({
    mark: number || (numbered ? [...name][0]?.toUpperCase() ?? "" : String(index + 1)),
    name: name || titles[index]!.trim(),
  }));
}
