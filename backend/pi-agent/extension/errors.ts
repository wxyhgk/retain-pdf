/**
 * 模型报错转告后端（2026-12-25）。pi-acp 0.0.35 把模型的报错（密钥失效、余额不足、限流……）吞掉，照样报「正常结束」，
 * pi 的 stderr 也不转，用户只看到一条空的回答。这里把最后一次问模型的报错写进后端给的文件（`RETAIN_PI_ERROR_FILE`，
 * 在这次连接私有的目录里），后端托管的会话收尾时读。后来又问成了（pi 自己重试）就删掉。
 */
import { renameSync, rmSync, writeFileSync } from "node:fs";

export const ERROR_FILE_ENV = "RETAIN_PI_ERROR_FILE";

export function reportModelErrors(
  pi: { on: (event: string, handler: (event: any) => unknown) => unknown },
  file: string | undefined = process.env[ERROR_FILE_ENV],
): void {
  if (!file) return;
  pi.on("message_end", (event: { message?: { role?: string; stopReason?: string; errorMessage?: string } }) => {
    const message = event.message;
    if (message?.role !== "assistant") return;
    try {
      if (message.stopReason === "error") {
        writeFileSync(`${file}.tmp`, JSON.stringify({ message: message.errorMessage ?? "" }), { mode: 0o600 });
        renameSync(`${file}.tmp`, file);
      } else {
        rmSync(file, { force: true });
      }
    } catch {
      // 写不进去就和以前一样：后端看到的是一条空回答，会提醒
    }
  });
}
