// KaTeX 的样式表（字体）由宿主给地址（桌面版离线也能用），打开窗口时插一个 <link>。2026-11-29 从 AskWindow.tsx 挪出来（那个文件要在 380 行以内）。
import { useEffect } from "react";
const KATEX_LINK_ID = "retainpdf-katex-css";
export function useKatexStylesheet(href) {
    useEffect(() => {
        if (typeof document === "undefined" || !href || document.getElementById(KATEX_LINK_ID))
            return;
        const link = document.createElement("link");
        link.id = KATEX_LINK_ID;
        link.rel = "stylesheet";
        link.href = href;
        document.head.appendChild(link);
    }, [href]);
}
