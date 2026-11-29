// 宿主要窗口滚到某一条消息（阅读页：点书页上的「?」，滚到主对话里当时那一问，2026-11-29）：滚到中间，闪一下（data-ask-flash）。
// 窗口可能刚换了一批消息（往前读了几页、重画），找不到就每帧再找，最多 1.5 秒。
import { useEffect } from "react";
export function useFocusMessage(root, focus) {
    const id = focus?.id;
    const serial = focus?.serial;
    useEffect(() => {
        if (!id)
            return;
        let frame = 0;
        let flash = 0;
        const until = performance.now() + 1500;
        const find = () => {
            const node = root.current?.querySelector(`[data-message-id="${CSS.escape(id)}"]`);
            if (!node) {
                if (performance.now() < until)
                    frame = requestAnimationFrame(find);
                return;
            }
            node.scrollIntoView({ block: "center", behavior: "smooth" });
            node.removeAttribute("data-ask-flash");
            void node.offsetWidth;
            node.setAttribute("data-ask-flash", "");
            flash = window.setTimeout(() => node.removeAttribute("data-ask-flash"), 1800);
        };
        frame = requestAnimationFrame(find);
        return () => {
            cancelAnimationFrame(frame);
            window.clearTimeout(flash);
        };
    }, [root, id, serial]);
}
