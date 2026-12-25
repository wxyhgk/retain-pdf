// 几处共用的字的处理：比对时怎么算一样、公式怎么切出来、指纹和编号。

/** 比对用：全角半角、大小写、空白、$ 和花括号、只管排版的命令都不算数。 */
export function squash(text: unknown): string {
  return `${text ?? ""}`
    .normalize("NFKC")
    .replace(/\\(?:mathrm|mathbf|mathit|text|displaystyle|left|right)\b|[\s${}\\,;~]/g, "")
    .toLowerCase();
}

export type MathSegment = { tex: string; display: boolean };

/** 切出 $…$ 和 $$…$$；rest 是剩下的字（还有 $ 就是没成对）。 */
export function splitMath(text: string): { math: MathSegment[]; rest: string } {
  const math: MathSegment[] = [];
  const rest = `${text ?? ""}`.replace(/\\\$/g, "").replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+)\$/g, (_all, display: string | undefined, inline: string | undefined) => {
    math.push({ tex: (display ?? inline ?? "").trim(), display: display !== undefined });
    return " ";
  });
  return { math, rest };
}

/** 53 位的字符串指纹（cyrb53，公有领域）：只用来认重复，不防伪造。 */
export function fingerprint(text: string): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (const char of text) {
    const code = char.codePointAt(0) as number;
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16).padStart(14, "0");
}

/** 局域网用 http 打开的页面没有 randomUUID，退回时间加随机数。 */
export function newId(prefix: "q" | "a"): string {
  const random = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  return `${prefix}-${random}`;
}
