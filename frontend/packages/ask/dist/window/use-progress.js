// 在答没在答、最后问的是哪句、输入框里写着没发的：收起来以后宿主画那一条用（2026-12-26 回答写在页边）。变了才说。
import { useEffect, useRef } from "react";
import { splitQuote } from "./answer-quote.js";
/** 最后一问的字（开头引用的那段不算）。 */
export function lastQuestion(messages) {
    const question = [...messages].reverse().find(({ role }) => role === "user");
    const text = question?.content.map((part) => (part.type === "text" ? part.text : "")).join("").trim() || "";
    return splitQuote(text)?.rest.trim() || text;
}
export function useProgress(thread, onProgress) {
    const listener = useRef(onProgress);
    listener.current = onProgress;
    useEffect(() => {
        let last = { running: false, failed: false, question: "", draft: "" };
        const read = () => {
            const { isRunning, messages } = thread.getState();
            const status = messages[messages.length - 1]?.status;
            const next = { running: isRunning, failed: status?.type === "incomplete" && status.reason === "error", question: lastQuestion(messages), draft: thread.composer.getState().text.trim() };
            if (next.running === last.running && next.failed === last.failed && next.question === last.question && next.draft === last.draft)
                return;
            last = next;
            listener.current?.(next);
        };
        read();
        const stops = [thread.subscribe(read), thread.composer.subscribe(read)];
        return () => stops.forEach((stop) => stop());
    }, [thread]);
}
