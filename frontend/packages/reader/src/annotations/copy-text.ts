/** 把一段字放进剪贴板；局域网 http 打开的页面没有 clipboard API，借一个看不见的输入框让浏览器复制。 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (globalThis.navigator?.clipboard?.writeText) {
      await globalThis.navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 落到下面
  }
  const holder = document.createElement("textarea");
  holder.value = text;
  holder.style.cssText = "position:fixed;top:0;left:-9999px";
  document.body.append(holder);
  holder.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    holder.remove();
  }
}
