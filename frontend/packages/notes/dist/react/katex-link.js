/** KaTeX 的样式和字体由宿主托管，用到笔记时插一个 `<link>`；id 和提问窗（@retainpdf/ask）用的是同一个，两边只插一次。 */
import { useEffect } from 'react';
const KATEX_LINK_ID = 'retainpdf-katex-css';
export function useKatexStylesheet(href) {
    useEffect(() => {
        if (!href || document.getElementById(KATEX_LINK_ID))
            return;
        const link = document.createElement('link');
        link.id = KATEX_LINK_ID;
        link.rel = 'stylesheet';
        link.href = href;
        document.head.append(link);
    }, [href]);
}
