// 桌面端自动更新（electron-updater）从 GitHub 拿到的更新说明是 HTML，这里换成弹窗里能读的纯文字。
// 「下载」那一段（各系统的安装包列表）去掉：新版本软件自己已经下好了，不用用户再挑安装包。

const BLOCK_TAGS = new Set(["P", "DIV", "UL", "OL", "TABLE", "TR", "H1", "H2", "H3", "H4", "H5", "H6", "PRE", "BLOCKQUOTE"]);
const DOWNLOAD_HEADING = /^(下载|download)/i;

function textOfNode(node: Node): string {
  if (node.nodeType === 3) return (node.textContent || "").replace(/\s+/g, " ");
  const tag = node.nodeName;
  if (tag === "BR") return "\n";
  const inner = Array.from(node.childNodes).map(textOfNode).join("");
  if (tag === "LI") return `\n• ${inner.trim()}`;
  if (tag === "TD" || tag === "TH") return `${inner.trim()}  `;
  return BLOCK_TAGS.has(tag) ? `\n${inner.trim()}\n` : inner;
}

function removeDownloadSection(body: HTMLElement) {
  for (const heading of Array.from(body.querySelectorAll("h1, h2, h3"))) {
    if (!DOWNLOAD_HEADING.test((heading.textContent || "").trim())) continue;
    let next = heading.nextElementSibling;
    while (next && !(/^H[1-3]$/.test(next.tagName) && next.tagName <= heading.tagName)) {
      const following = next.nextElementSibling;
      next.remove();
      next = following;
    }
    heading.remove();
  }
}

export function desktopReleaseNotesText(notes = ""): string {
  if (!/<[a-z][^>]*>/i.test(notes)) return notes;
  const { body } = new DOMParser().parseFromString(notes, "text/html");
  removeDownloadSection(body);
  return Array.from(body.childNodes).map(textOfNode).join("")
    .split("\n")
    .map((line) => line.trim())
    .filter((line, index, lines) => line || (index > 0 && lines[index - 1]))
    .join("\n")
    .trim();
}
