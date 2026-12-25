// 阅读页现在是不是深色（设置里随时能换）：皮肤写在 <html> 的 class 和 data-theme 上。
import { useSyncExternalStore } from "react";

const isDark = () => document.documentElement.classList.contains("theme-dark") || document.documentElement.dataset.theme === "night";

function watch(changed: () => void): () => void {
  const observer = new MutationObserver(changed);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
  return () => observer.disconnect();
}

export function useDarkPage(): boolean {
  return useSyncExternalStore(watch, isDark, () => false);
}
