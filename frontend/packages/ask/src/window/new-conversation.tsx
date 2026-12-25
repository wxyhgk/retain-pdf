// 输入框那一排最右边、发送左边的「开个新对话」（2026-12-04 用户：「增加新的对话不是在底部」——以前在标题栏「主对话 ▾」菜单里）。
// 宿主给 onNewConversation 才有；还没聊过（窗口里没有消息）时灰着，免得收起一段空对话。点了直接开，不再先问一句。
import { createContext, useContext, useState, type ReactElement } from "react";
import { ITEM_ICON, NewAskIcon } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";
import { useAuiState } from "@assistant-ui/react";

import { AskSpinner } from "./spinner.js";

export const NewConversationContext = createContext<(() => Promise<void> | void) | null>(null);

export function NewConversationButton(): ReactElement | null {
  const start = useContext(NewConversationContext);
  const empty = useAuiState((state) => state.thread.messages.length === 0);
  const [busy, setBusy] = useState(false);
  if (!start) return null;
  return (
    <Button
      className="ask-icon ask-new-conversation"
      aria-label="开个新对话"
      title={empty ? "还没聊，不用开新的" : "开个新对话（现在这段收进「以前的对话」）"}
      disabled={busy || empty}
      onClick={async () => {
        setBusy(true);
        try {
          await start();
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? <AskSpinner /> : <NewAskIcon {...ITEM_ICON} aria-hidden />}
    </Button>
  );
}
