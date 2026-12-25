// 提问窗标题栏左边的对话菜单（2026-11-27）：用户心里的东西是「对话」——现在这段、以前的——不是「归档」这个动作。
// - 按钮上写现在看的是哪段：主对话 / 副对话 · 标题 / 以前的对话 · 日期；
// - 点开：不在主对话时最上面「回主对话」；下面列这本书以前的对话，点了只读地看。
// - 2026-12-04 用户嫌乱（空的「以前的对话」占一大块、「开个新对话」压在底下）：「开个新对话」挪到提问窗底部输入框那一排
//   （@retainpdf/ask 的 new-conversation.tsx，ReaderAskPanel 给 onNewConversation），点了直接开；
//   这里只管看以前的，没有以前的对话、也不在别处时只是一行字，不出下拉。
import { useEffect, useState, type ReactElement } from "react";
import { BackIcon, CARET_ICON, CaretIcon, ITEM_ICON } from "@retainpdf/icons";
import { AskHeadMenu, AskHeadMenuItem } from "@retainpdf/ask/window";

import type { AskConversationRecord } from "@retainpdf/api/ai";
import type { useAskConversation } from "./use-ask-conversation.js";

type AskState = ReturnType<typeof useAskConversation>;

/** 以前的主对话叫什么：有自己的标题写标题，日期是最后一次说话那天。 */
export function archivedLabel(record: AskConversationRecord): string {
  const title = record.title && record.title !== "主对话" ? `${record.title} · ` : "";
  return `${title}${record.updated_at.slice(0, 10)}`;
}

/** 按钮上写的：现在看的是哪段对话。 */
export function conversationLabel(conversation: AskConversationRecord | null | undefined): string {
  if (conversation?.kind === "main" && conversation.status === "archived") return `以前的对话 · ${archivedLabel(conversation)}`;
  if (conversation?.kind === "side") return `副对话 · ${conversation.title || "未命名"}`;
  return "主对话";
}

/** 这本书以前的对话：打开提问窗、换了一段（开了新对话、回主对话……）时重新取，好决定出不出下拉。 */
function useArchivedList(ask: AskState, canList: boolean): { list: AskConversationRecord[] | null; error: string } {
  const [list, setList] = useState<AskConversationRecord[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!canList || !ask.persistent) return undefined;
    let cancelled = false;
    setError("");
    ask.listArchived().then(
      (records) => !cancelled && setList(records),
      (failure) => !cancelled && setError(failure instanceof Error ? failure.message : String(failure)),
    );
    return () => {
      cancelled = true;
    };
  }, [canList, ask.persistent, ask.view.key]); // eslint-disable-line react-hooks/exhaustive-deps
  return { list, error };
}

/** 标题栏左边的「主对话 ▾」。没有按书存的对话（宿主没给接口）、或者没有以前的对话时只是一行字。 */
export function ReaderAskConversationMenu({ ask, canList }: { ask: AskState; canList: boolean }): ReactElement {
  const { list, error } = useArchivedList(ask, canList);
  const conversation = ask.view.conversation;
  const label = conversationLabel(conversation);
  const elsewhere = Boolean(conversation && (conversation.kind === "side" || conversation.status === "archived"));
  const past = canList && (Boolean(list?.length) || Boolean(error));
  if (!ask.persistent || (!past && !elsewhere)) {
    return <span className="reader-ask-crumb" title="一直延续的主对话：换书、换 agent 都接着聊">{label}</span>;
  }
  const shown = conversation?.conversation_id;
  return (
    <AskHeadMenu
      className="reader-ask-conversations"
      title={`${label}：看以前的对话`}
      label={<><span className="reader-ask-crumb">{label}</span><CaretIcon {...CARET_ICON} aria-hidden /></>}
    >
      {(close) => (
        <>
          {elsewhere ? (
            <AskHeadMenuItem
              icon={<BackIcon {...ITEM_ICON} aria-hidden />}
              label="回主对话"
              hint={conversation?.kind === "side" ? "这个副对话留着，之后能回来" : "回到这本书现在的这段"}
              onClick={() => { close(); void ask.backToMain(); }}
            />
          ) : null}
          {past ? (
            <section className="reader-ask-history" aria-label="以前的对话">
              {error ? <p className="reader-ask-history-note">{error}</p> : (list || []).map((record) => (
                <AskHeadMenuItem
                  key={record.conversation_id}
                  label={archivedLabel(record)}
                  trailing={`${record.message_count} 条`}
                  current={record.conversation_id === shown}
                  onClick={() => {
                    close();
                    void ask.viewArchived(record);
                  }}
                />
              ))}
            </section>
          ) : null}
        </>
      )}
    </AskHeadMenu>
  );
}
