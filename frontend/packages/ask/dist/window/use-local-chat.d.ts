import type { AskChat, AskChatAgent } from "./ask-chat.js";
import type { AskWindowProps } from "./window-props.js";
export declare function useLocalChat({ port, context, onContextUsed, onRewrite, initialMessages, renewSession, onTurn, onTurnDone }: AskWindowProps, { agentId }: AskChatAgent): AskChat;
