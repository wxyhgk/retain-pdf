import type { AskLivePort } from "../live/types.js";
import type { AskChat, AskChatAgent } from "./ask-chat.js";
import type { AskWindowProps } from "./window-props.js";
export declare function useLiveChat(props: AskWindowProps, live: AskLivePort, { agentId, setAgentId }: AskChatAgent): AskChat;
