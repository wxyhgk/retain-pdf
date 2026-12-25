// 书页上的字从哪儿开始（选字菜单写在它左边的白边里）：一栏里每行开头对得很齐，数一数哪几个横坐标开头的行最多。

/** 差这么多像素以内算对齐。 */
const NEAR = 4;
/** 两栏至少隔开页宽的这么多；近的是同一栏里的缩进、列表。 */
const APART = 0.25;

/** lefts：这一页每段字的左边；at：选中的字从哪儿开始；width：页宽。返回它所在那一栏的左边，和它是不是最左边那一栏；看不出来是 null。 */
export function textColumn(lefts: readonly number[], at: number, width: number): { left: number; first: boolean } | null {
  const starts: { left: number; count: number }[] = [];
  for (const left of [...lefts].sort((a, b) => a - b)) {
    const last = starts[starts.length - 1];
    if (last && left - last.left <= NEAR) last.count += 1;
    else starts.push({ left, count: 1 });
  }
  const most = Math.max(0, ...starts.map(({ count }) => count));
  if (most < 3) return null;
  const columns: number[] = [];
  for (const { left, count } of starts) {
    // 公式、上下标、页边竖着的编号也有自己的左边，只是凑不成几行。
    if (count < Math.max(3, most * 0.35)) continue;
    if (!columns.length || left - columns[columns.length - 1] > width * APART) columns.push(left);
  }
  const own = columns.filter((left) => left <= at + NEAR).pop();
  return own === undefined ? null : { left: own, first: own === columns[0] };
}
