// 窗口自己连 ACP（宿主给的 openSession）：演示模式、没有对话可存的地方、只能看的旧对话。会话跟着窗口，关窗就断。
// 有后端托管的会话时用 use-live-chat.ts。2026-12-26 从 AskWindow.tsx 拆出来。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocalRuntime } from "@assistant-ui/react";
import { toInitialMessages } from "../acp/messages.js";
import { PermissionStore, createAcpChatAdapter } from "../acp/adapter.js";
import { AskImageAttachmentAdapter } from "./image-attachments.js";
import { loadDesiredConfig, saveDesiredConfig } from "./config-memory.js";
import { useTurns } from "./use-turns.js";
export function useLocalChat({ port, context, onContextUsed, onRewrite, initialMessages, renewSession, onTurn, onTurnDone }, { agentId }) {
    const live = useRef({ agentId, context, onContextUsed, onRewrite });
    live.current = { agentId, context, onContextUsed, onRewrite };
    const [asked, setAsked] = useState(() => new Map());
    const permissions = useMemo(() => new PermissionStore(), []);
    // agent 的设置项（ACP 的 configOptions）；用户选过的值按 agent 记在本机浏览器里，新会话再设一次。
    const [config, setOptions] = useState([]);
    const chat = useMemo(() => createAcpChatAdapter({
        port,
        permissions,
        getAgentId: () => live.current.agentId,
        getContext: () => live.current.context,
        initialIds: (initialMessages || []).map((message) => message.id || ""),
        onRewrite: async (questionId) => live.current.onRewrite?.(questionId),
        onAsked: (messageId, used) => {
            if (!used)
                return;
            setAsked((current) => new Map(current).set(messageId, { page: used.page, label: used.label, data: used.meta }));
            live.current.onContextUsed?.(used);
        },
        onConfig: setOptions,
        getDesiredConfig: () => loadDesiredConfig(live.current.agentId),
    }), [port, permissions]);
    useEffect(() => () => chat.close(), [chat]);
    useEffect(() => { if (renewSession)
        chat.renew(); }, [chat, renewSession]);
    // 选了 agent 就提前开会话：不用先问一句，就能看到它有哪些模型、思考强度。
    useEffect(() => {
        setOptions([]);
        if (agentId)
            void chat.prepare();
    }, [chat, agentId]);
    const setConfig = useCallback((configId, value) => {
        saveDesiredConfig(live.current.agentId, configId, value);
        setOptions((current) => current.map((option) => (option.id === configId ? { ...option, currentValue: value } : option)));
        void chat.setConfig(configId, value).catch(() => { });
    }, [chat]);
    // 之前的问答接着显示（agent 那边是新会话：出处和之前几轮会跟着下一问带过去，见 acp/adapter.ts）。
    const [initial] = useState(() => toInitialMessages(initialMessages || []));
    // 输入框的「+」：贴图片（截图、扫描页、图表）一起问；发出去是 ACP 的 image 块。
    const attachments = useMemo(() => new AskImageAttachmentAdapter(), []);
    const runtime = useLocalRuntime(chat.adapter, { initialMessages: initial, adapters: { attachments } });
    // 每答完一轮交给宿主（use-turns.ts）。
    const currentAgent = useCallback(() => live.current.agentId, []);
    useTurns({ thread: runtime.thread, agentId: currentAgent, run: chat.lastRun, sessionId: chat.sessionId, onTurn, onTurnDone });
    const [opening] = useState(() => ({ after: initial[initial.length - 1]?.id ?? null, count: initial.length }));
    return { runtime, config, setConfig, requests: permissions, phase: chat.phase, queue: null, asked, opening, problem: "" };
}
