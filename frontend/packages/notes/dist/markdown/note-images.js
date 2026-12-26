/**
 * 笔记里的图：只有随笔记带着的（`data:`、`blob:`）和本机后端给的（同源）才画出来；外站的一律不自动取
 * ——打开一条笔记不该往外发请求——显示成一行「图片：说明」，Markdown 照旧。编辑器和显示共用。
 */
export function isOwnImage(src) {
    const value = src.trim();
    if (/^data:image\/(?:png|jpe?g|gif|webp|avif|bmp|svg\+xml)[;,]/iu.test(value) || /^blob:/iu.test(value))
        return true;
    if (/^\/(?!\/)/u.test(value))
        return true;
    try {
        return /^https?:/iu.test(value) && new URL(value).origin === globalThis.location?.origin;
    }
    catch {
        return false;
    }
}
/** 没画出来的图写成什么。 */
export const imageLabel = (alt) => (alt.trim() ? `图片：${alt.trim()}` : '图片');
