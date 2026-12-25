// 在书页的文字层里找到引文那一句（考考我标出处用）：只比字母、数字、汉字，断行、连字符、标点、字体换段都不管；
// 公式两边对不上（一边是 LaTeX，一边是画出来的字），跳过它、把前后的字连起来。
type Letters = { text: string; at: { node: Text; start: number; end: number }[] };

const KEEP = /[\p{L}\p{N}]/u;

function lettersIn(data: string): { char: string; start: number; end: number }[] {
  const out: { char: string; start: number; end: number }[] = [];
  let start = 0;
  for (const raw of data) {
    const end = start + raw.length;
    for (const char of raw.normalize("NFKC").toLowerCase()) if (KEEP.test(char)) out.push({ char, start, end });
    start = end;
  }
  return out;
}

function readLayer(layer: Element): Letters {
  const letters: Letters = { text: "", at: [] };
  const walker = layer.ownerDocument.createTreeWalker(layer, 4 /* NodeFilter.SHOW_TEXT */);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    for (const { char, start, end } of lettersIn(node.data)) {
      // 一个字可能是两个 UTF-16 单位，位置按单位记。
      for (let unit = 0; unit < char.length; unit += 1) letters.at.push({ node, start, end });
      letters.text += char;
    }
  }
  return letters;
}

/** 引文里公式之外的几截字。 */
export function quotePieces(quote: string): string[] {
  return quote.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((part) => lettersIn(part).map(({ char }) => char).join("")).filter(Boolean);
}

const EDGE = 12;
/** 一截字从 from 往后第一次出现在哪；中间有对不上的字（识别错、公式画成的字）就认头尾。 */
function locate(text: string, piece: string, from: number): [number, number] | null {
  const whole = text.indexOf(piece, from);
  if (whole >= 0) return [whole, whole + piece.length];
  if (piece.length < EDGE * 2) return null;
  const head = text.indexOf(piece.slice(0, EDGE), from);
  if (head < 0) return null;
  const tail = text.indexOf(piece.slice(-EDGE), head);
  return tail >= 0 && tail - head < piece.length * 1.5 ? [head, tail + EDGE] : null;
}

/** near：这个位置在不在出处那一块里（同一句话一页上可能出现两次）。找不到是 null，标整块。 */
export function quoteRange(layer: Element, quote: string, near: (range: Range) => boolean = () => true): Range | null {
  const pieces = quotePieces(quote);
  if (pieces.join("").length < 4) return null;
  const { text, at } = readLayer(layer);
  const [first, ...rest] = pieces;
  for (let from = 0, hit = locate(text, first, from); hit; from = hit[0] + 1, hit = locate(text, first, from)) {
    let end = hit[1];
    for (const piece of rest) {
      const next = locate(text, piece, end);
      // 公式画出来的字不会太长：隔太远就是别处的同一个词了。
      if (next && next[0] - end < 160) end = next[1];
    }
    const range = layer.ownerDocument.createRange();
    range.setStart(at[hit[0]].node, at[hit[0]].start);
    range.setEnd(at[end - 1].node, at[end - 1].end);
    if (near(range)) return range;
  }
  return null;
}
