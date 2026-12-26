export type SseFrame = {
    id: string;
    event: string;
    data: string;
};
/** 一帧（两个空行之间的几行）；只有注释的（保活）是 null。 */
export declare function parseSseFrame(rawFrame: string): SseFrame | null;
/** 这么久一个字节都没来（后端 15 秒一次保活）就当断了：电脑睡过一觉以后，浏览器自己常常不知道连接已经没了。 */
export declare const SSE_SILENT_MS = 45000;
/** 一帧一帧交出去，流结束才返回。silentMs 给了就看着保活，太久没动静抛错（调用方照断线重连）。 */
export declare function readSse(body: ReadableStream<Uint8Array>, onFrame: (frame: SseFrame) => void | Promise<void>, { silentMs }?: {
    silentMs?: number;
}): Promise<void>;
