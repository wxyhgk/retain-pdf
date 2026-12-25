// 文字层里压着一点的词（窗口坐标）：「书本」平铺的那份文字层没有标记（textMarks 只画在上下滚的书页上），点了现找。
export function wordInText(layer: Element, pattern: RegExp, x: number, y: number): { text: string; rect: DOMRect } | null {
  const holds = ({ left, right, top, bottom }: DOMRect) => x >= left && x <= right && y >= top && y <= bottom;
  const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    if (!node.parentElement || !holds(node.parentElement.getBoundingClientRect())) continue;
    for (const { index, 0: text } of node.data.matchAll(pattern)) {
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + text.length);
      const rect = range.getBoundingClientRect();
      if (holds(rect)) return { text, rect };
    }
  }
  return null;
}
