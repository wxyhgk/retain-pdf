// 读一条事件流（SSE）：用 fetch 读响应体——浏览器自带的 EventSource 带不了 X-API-Key 请求头。
// 边翻边看的进度（live-translation.ts）、后端托管的问答会话（ask-sessions.ts）都用它。
/** 一帧（两个空行之间的几行）；只有注释的（保活）是 null。 */
export function parseSseFrame(rawFrame) {
    let id = "";
    let event = "message";
    const data = [];
    for (const rawLine of rawFrame.split(/\r?\n/)) {
        if (!rawLine || rawLine.startsWith(":"))
            continue;
        const separator = rawLine.indexOf(":");
        const field = separator < 0 ? rawLine : rawLine.slice(0, separator);
        let value = separator < 0 ? "" : rawLine.slice(separator + 1);
        if (value.startsWith(" "))
            value = value.slice(1);
        if (field === "id")
            id = value;
        else if (field === "event")
            event = value || "message";
        else if (field === "data")
            data.push(value);
    }
    if (!data.length)
        return null;
    return { id, event, data: data.join("\n") };
}
/** 这么久一个字节都没来（后端 15 秒一次保活）就当断了：电脑睡过一觉以后，浏览器自己常常不知道连接已经没了。 */
export const SSE_SILENT_MS = 45_000;
/** 一帧一帧交出去，流结束才返回。silentMs 给了就看着保活，太久没动静抛错（调用方照断线重连）。 */
export async function readSse(body, onFrame, { silentMs = 0 } = {}) {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    const flush = async (final) => {
        if (final)
            buffer += decoder.decode();
        for (let match = /\r?\n\r?\n/.exec(buffer); match; match = /\r?\n\r?\n/.exec(buffer)) {
            const frame = parseSseFrame(buffer.slice(0, match.index));
            buffer = buffer.slice(match.index + match[0].length);
            if (frame)
                await onFrame(frame);
        }
        if (!final || !buffer.trim())
            return;
        const frame = parseSseFrame(buffer);
        buffer = "";
        if (frame)
            await onFrame(frame);
    };
    const next = () => {
        if (!silentMs)
            return reader.read();
        let timer;
        const silent = new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error("event stream went silent")), silentMs);
        });
        return Promise.race([reader.read(), silent]).finally(() => clearTimeout(timer));
    };
    let failed = false;
    try {
        while (true) {
            const { done, value } = await next();
            if (done)
                break;
            buffer += decoder.decode(value, { stream: true });
            await flush(false);
        }
        await flush(true);
    }
    catch (error) {
        failed = true;
        throw error;
    }
    finally {
        // 异常退出（onFrame 抛错、帧解析失败）不经过 abort signal，fetch 不会被中止：只 releaseLock 的话响应体仍然开着，
        // 而调用方紧接着就退避重连。后端的事件循环永不自行结束，于是每条孤儿连接都常驻；HTTP/1.1 下浏览器每源约 6 条连接，
        // 几轮之后阅读器其它请求会被排队饿死。
        if (failed)
            await reader.cancel().catch(() => { });
        reader.releaseLock();
    }
}
