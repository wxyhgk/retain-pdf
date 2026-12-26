// 输入框上面：排着的几问（2026-12-26）。正在答时也能接着问，答完自动发下一问；每一问能撤回（字放回输入框），
// 停掉、没答成以后队列停住，给「接着发」。停靠的窗口和写在页边的共用。
import { createContext, useContext, type ReactElement } from "react";
import { useAui } from "@assistant-ui/react";
import { CloseIcon, SMALL_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import type { LiveQueueRow } from "../live/queue.js";

export type AskQueue = {
  rows: readonly LiveQueueRow[];
  /** 停住了：等用户说接着发。 */
  paused: boolean;
  /** 返回还没问出去的那句；刚好问出去了是 null。 */
  withdraw: (id: string) => Promise<string | null>;
  /** 没排上的那一问再发。 */
  retry: (row: LiveQueueRow) => void;
  resume: () => void;
};

export const AskQueueContext = createContext<AskQueue | null>(null);

export function QueueStrip(): ReactElement | null {
  const queue = useContext(AskQueueContext);
  const aui = useAui();
  if (!queue?.rows.length) return null;
  const take = async (id: string) => {
    const text = await queue.withdraw(id);
    // 正在写别的就不去动它。
    if (text && !aui.composer.getState().text.trim()) aui.composer.setText(text);
  };
  const waiting = queue.rows.filter(({ error }) => !error).length;
  return (
    <div className="ask-queue" role="group" aria-label="排着的问题">
      {queue.paused && waiting ? (
        <p className="ask-queue-paused">
          停住了，还有 {waiting} 问没发
          <Button className="ask-queue-word" onClick={queue.resume}>接着发</Button>
        </p>
      ) : null}
      <ul className="ask-queue-list">
        {queue.rows.map((row) => (
          <li key={row.id} className="ask-queue-row" data-failed={row.error ? "1" : undefined}>
            <span className="ask-queue-state">{row.error ? "没排上" : "排着"}</span>
            <span className="ask-queue-text" title={row.error ? `${row.text}\n\n${row.error}` : row.text}>{row.text}</span>
            {row.error ? <Button className="ask-queue-word" title={row.error} onClick={() => queue.retry(row)}>再发</Button> : null}
            {row.placed || row.error ? (
              <Button className="ask-icon ask-queue-drop" aria-label="撤回这一问" title="撤回，放回输入框" onClick={() => void take(row.id)}>
                <CloseIcon {...SMALL_ICON} aria-hidden />
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
