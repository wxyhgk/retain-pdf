/** 提问窗（@retainpdf/ask/window；宿主懒加载这一块）。
 *
 * - 窗口：react-rnd。三种摆法：浮动（标题栏拖动、边角调大小）、贴右边（占满右侧，左边框拖宽窄）、放大；双击标题栏放大 / 还原。
 *   Esc / ✕ 关。标题栏见 AskHeader.tsx（对话、「···」、窗口摆法）；谁来答（agent、模型、思考）在输入框那颗按钮（AskModelPicker.tsx）。
 * - 一直延续的对话（2026-11-26 主对话）：输入框上面是下一问带的出处、问题上面是问的哪儿、「深挖」、「已记住（撤销）」，见 conversation.tsx；
 *   每答完一轮交给宿主追加（use-turns.ts）。回答里选字，下一问引用那段（answer-quote.tsx）。
 * - 对话：整套照搬 assistant-ui 官方的 Thread（../ui/elements/thread.aui.tsx：复制、重新回答、改问题、版本切换、回到最下面、
 *   Markdown + KaTeX、思考、工具调用分组、许可），runtime 是 LocalRuntime + 我们的 ACP 适配（../acp/adapter.ts）。
 * - 我们往里塞的几块在 blocks.tsx：工具调用一行一个、工具分组的图标、计划 / 子 agent、「在想…」、用量（图标）、常问。
 * - 回答和工具调用里的页码能点（page-citations.ts、AskPageLink.tsx），点了交给宿主跳页。
 * 宿主给什么、能改什么：见包的 README.md。
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Rnd } from "react-rnd";
import { FullIcon, SMALL_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";
import { AssistantRuntimeProvider, makeAssistantDataUI, useLocalRuntime } from "@assistant-ui/react";

import type { AskAgent, AskAnswerAction, AskAttachTool, AskConfigOption, AskContext, AskContextOffer, AskMemoryNotice, AskMessage, AskMessageContext, AskPort, AskTurnRecord } from "../contract.js";
import { toInitialMessages } from "../acp/messages.js";
import { PermissionStore, createAcpChatAdapter } from "../acp/adapter.js";
import { Thread } from "../ui/elements/thread.aui.js";
import {
  AskImageAttachmentAdapter,
  AskPhaseContext,
  AskToolGroup,
  PermissionContext,
  PlanBlock,
  SubagentBlock,
  ToolCard,
  Waiting,
  makeMessageFooter,
  makeWelcome,
} from "./blocks.js";
import { AskHeader } from "./AskHeader.js";
import { AskAgentsContext, InstallNote, shortAgentName, type AskAgentsState } from "./agent-row.js";
import { useAskAgents } from "./use-agents.js";
import { SwitchNote, useSwitchNote } from "./switch-note.js";
import { useFocusMessage } from "./focus-message.js";
import { AskQuestionIndex } from "./question-index.js";
import { useKatexStylesheet } from "./katex-link.js";
import type { AskHeaderMenuItem } from "./head-menu.js";
import type { AskWindowMode } from "./AskHeader.js";
import { AskPageContext, type AskPageJump } from "./AskPageLink.js";
import { AskCitationContext, useCitationHost, type AskCitations } from "./AskCitation.js";
import { AskSendContext } from "./ask-send.js";
import { AskAgentSettings, AskConfigContext, currentEffort, type AskConfigState } from "./AskModelPicker.js";
import { loadDesiredConfig, saveDesiredConfig } from "./config-memory.js";
import { saveWindowMemory } from "./window-memory.js";
import { useWindowLayout, type AskDockInsets } from "./use-window-layout.js";
import { HostedDock } from "./dock-host.js";
import { useWideBlocks } from "./wide-blocks.js";
import { AskConversationContext, ConversationFooter, EarlierHistory, MessageAfter, QuestionContextTag, type AskConversationUi } from "./conversation.js";
import { AnswerQuoteProvider, ComposerBars, UserText, useAnswerQuote } from "./answer-quote.js";
import { AttachTools, AttachToolsContext, useHostAttachments } from "./attach-tools.js";
import { useTurns } from "./use-turns.js";
import { NewConversationButton, NewConversationContext } from "./new-conversation.js";

/** 输入框那一行：宿主的「带上……」按钮，再是 agent 的设置（模型、思考强度），最右边（发送左边）开个新对话。 */
function ComposerExtra(): ReactElement {
  return (
    <>
      <AttachTools />
      <AskAgentSettings />
      <NewConversationButton />
    </>
  );
}

// 计划、子 agent 是 data 部件：按 assistant-ui 的办法注册渲染（挂在 runtime 里面才生效）。
const PlanDataUI = makeAssistantDataUI({ name: "plan", render: PlanBlock });
const SubagentDataUI = makeAssistantDataUI({ name: "subagent", render: SubagentBlock });

// 测试和别处照旧从这里取。
export { ASK_IMAGE_MAX_BYTES, ASK_IMAGE_TYPES, ASK_SLOW_HINT_MS } from "./blocks.js";

export type AskWindowProps = {
  port: AskPort;
  /**
   * 下一问带的出处（输入框上面的小标签、发给 agent 的那段字和 _meta）；没有是 null。
   * 发问那一刻读；发出去以后交 onContextUsed，宿主清掉（不然下一问还带）。
   */
  context: AskContext | null;
  onContextUsed?: (context: AskContext) => void;
  /** 小标签上的 ×：这一问不带出处。不给就没有 ×。 */
  onContextClear?: () => void;
  onClose: () => void;
  /** 标题栏左边（主对话 / 副对话的面包屑）。 */
  title?: ReactNode;
  /** 标题栏右边多放的按钮（旧写法；不常用的放 headerMenu）。 */
  headerActions?: ReactNode;
  /** 标题栏「···」里的项（不常用的：阅读页的记忆）。 */
  headerMenu?: readonly AskHeaderMenuItem[];
  /** 对话下面、输入框外面多放的一条（副对话的「结束」）。 */
  footer?: ReactNode;
  /** 点问题上面的小标签：回到问的那一处。 */
  onShowContext?: (context: AskMessageContext) => void;
  /** 之前的问答（宿主存的），接着显示。 */
  initialMessages?: readonly AskMessage[];
  /** 「看更早的」：宿主再取一页、换掉 initialMessages 重开窗口。没有更早的给 null。 */
  earlier?: { loading: boolean; load: () => void } | null;
  /** 每答完一轮：这一轮交出去追加（问题、回答、出处、记下的记忆）。 */
  onTurn?: (turn: AskTurnRecord) => void;
  /** 每答完一轮：整段问答交出去存（按书存问答记录的老用法）。sessionId 是答这一轮的 ACP 会话。 */
  onTurnDone?: (messages: AskMessage[], agentId: string, sessionId?: string) => void;
  /** 「深挖」：从这条回答开副对话。不给就没有这个按钮。 */
  onFork?: (message: { id?: string; text: string }) => void;
  /** 结论卡片上的「看副对话」。 */
  onOpenSide?: (sideId: string) => void;
  /** 「已记住」的撤销。不给就不能撤销。 */
  onForgetMemory?: (memoryId: string) => Promise<void>;
  /** 改了一条已经发过的问 / 重新回答（窗口里的编号）：宿主先作废它和之后的，返回那一问原来的出处。不给就照旧只在窗口里分叉。 */
  onRewrite?: (questionId: string) => Promise<AskContext | null | void>;
  /** 宿主事后查到的「已记住」（按 onTurn 交出的 answerId）：agent 不在工具卡片 _meta 里报记忆时用。 */
  memories?: ReadonlyMap<string, readonly AskMemoryNotice[]>;
  /** 只能看（以前按书存的问答）：没有输入框。 */
  readOnly?: boolean;
  /** 删掉这次提问。不给就没有删除按钮。 */
  onDelete?: () => void;
  /** 回答里的页码点了跳到那一页。不给页码就不能点。 */
  onJumpToPage?: (page: number) => void;
  /** 回答里的出处 [[段号#句号]]：查、点了跳过去、浮卡里的缩略图（2026-11-30）。不给就只画号。 */
  citations?: AskCitations;
  /** 一共几页（越界的数字不当页码）；0 是不知道。 */
  pageCount?: number;
  /** KaTeX 样式表的地址（宿主自己托管字体）；不给就不插，公式靠宿主页面已有的样式。 */
  katexStylesheetUrl?: string;
  /** 已经带着出处时宿主那边又选了一处（书页上新选的字）：输入框上面问换成它还是再加上它。 */
  contextOffer?: AskContextOffer | null;
  focusMessage?: { id: string; serial: number } | null; // 滚到这条、闪一下（宿主的「?」点进来），serial 变了再滚
  renewSession?: number; // 变了：下一问换新会话、只带压缩后的前文（主对话压缩过了，2026-12-02 长对话）
  /** 输入框那一行宿主加的「带上……」按钮（阅读页：带上这一页的截图）。 */
  attachTools?: readonly AskAttachTool[];
  /** 宿主从外面塞进来的附件（框选截图）：id 变了就加进输入框。 */
  attachRequest?: { id: number; files: readonly File[] } | null;
  /** 回答底下宿主加的动作（阅读页：「改这段译文」），只出在问题带着出处、宿主认这处的回答下面。 */
  answerAction?: AskAnswerAction | readonly AskAnswerAction[]; // 回答底下宿主加的动作（「改这段译文」「存成笔记」……）
  /** 窗口摆法变了（贴右边时宽多少）：宿主据此给书页让出右边（不盖字）。 */
  onLayout?: (layout: { mode: AskWindowMode; width: number }) => void;
  /** 宿主右边停了别的东西（阅读页的 Markdown 面板）：变成 true 的那一下，贴右边的窗口变回浮动。 */
  dockTaken?: boolean;
  /** 贴右边时上下让出宿主的栏（阅读页：顶栏、底栏的高）；不给是上 60、下 0。宿主给了 dockHost 时用不着。 */
  dockInsets?: AskDockInsets;
  /** 宿主的停靠栏（阅读页 .reader-dock 里那一格）：贴右边时窗口画进去，是页面的一栏而不是浮窗；不给就照旧浮在右边。 */
  dockHost?: HTMLElement | null;
  /** 输入框那一排最右边的「开个新对话」（2026-12-04 从阅读页标题栏菜单挪下来）：宿主收起现在这段、换个新的。不给就没有。 */
  onNewConversation?: () => Promise<void> | void;
};

export default function AskWindow(props: AskWindowProps): ReactElement {
  const { port, context, onContextUsed, onContextClear, onClose, title, headerActions, headerMenu, footer, onShowContext, initialMessages, earlier, onTurn, onTurnDone, onFork, onOpenSide, onForgetMemory, onRewrite, memories, readOnly, onDelete, onJumpToPage, citations, pageCount = 0, katexStylesheetUrl, onLayout, answerAction, attachTools, attachRequest, contextOffer, dockTaken, dockInsets, dockHost, onNewConversation } = props;
  useKatexStylesheet(katexStylesheetUrl);
  // agent 列表、默认挑哪个、代装（use-agents.ts）。
  const { agents, agentId, setAgentId, loadError, installing, install } = useAskAgents(port);
  const live = useRef({ agentId, context, onContextUsed, onRewrite });
  live.current = { agentId, context, onContextUsed, onRewrite };
  // 发出去的问题问的是哪儿（按消息编号；画问题上面的小标签）。
  const [asked, setAsked] = useState<ReadonlyMap<string, AskMessageContext>>(() => new Map());

  const permissions = useMemo(() => new PermissionStore(), []);
  // agent 的设置项（模型、思考强度……，ACP 的 configOptions）；用户选过的值按 agent 记在本机浏览器里，新会话再设一次。
  const [config, setConfig] = useState<AskConfigOption[]>([]);
  const chat = useMemo(
    () => createAcpChatAdapter({
      port,
      permissions,
      getAgentId: () => live.current.agentId,
      getContext: () => live.current.context,
      initialIds: (initialMessages || []).map((message) => message.id || ""),
      onRewrite: async (questionId) => live.current.onRewrite?.(questionId),
      onAsked: (messageId, used) => {
        if (!used) return;
        setAsked((current) => new Map(current).set(messageId, { page: used.page, label: used.label, data: used.meta }));
        live.current.onContextUsed?.(used);
      },
      onConfig: setConfig,
      getDesiredConfig: () => loadDesiredConfig(live.current.agentId),
    }),
    [port, permissions],
  );
  useEffect(() => () => chat.close(), [chat]);
  useEffect(() => { if (props.renewSession) chat.renew(); }, [chat, props.renewSession]);
  // 选了 agent 就提前开会话：不用先问一句，就能看到它有哪些模型、思考强度。
  useEffect(() => {
    setConfig([]);
    if (agentId) void chat.prepare();
  }, [chat, agentId]);
  const configState = useMemo<AskConfigState>(() => ({
    options: config,
    set: (configId, value) => {
      saveDesiredConfig(live.current.agentId, configId, value);
      setConfig((current) => current.map((option) => (option.id === configId ? { ...option, currentValue: value } : option)));
      void chat.setConfig(configId, value).catch(() => {});
    },
  }), [config, chat]);
  // 之前的问答接着显示（agent 那边是新会话：出处和之前几轮会跟着下一问带过去，见 acp-adapter）。
  const [initial] = useState(() => toInitialMessages(initialMessages || []));
  // 输入框的「+」：贴图片（截图、扫描页、图表）一起问；发出去是 ACP 的 image 块（acp-adapter 的 imageBlocks）。
  const attachments = useMemo(() => new AskImageAttachmentAdapter(), []);
  const runtime = useLocalRuntime(chat.adapter as never, { initialMessages: initial as never, adapters: { attachments } });
  // 每答完一轮交给宿主（use-turns.ts）。
  const currentAgent = useCallback(() => live.current.agentId, []);
  useTurns({ thread: runtime.thread as never, agentId: currentAgent, run: chat.lastRun, sessionId: chat.sessionId, onTurn, onTurnDone });
  // 回答里选字 → 下一问引用这段（answer-quote.tsx）。
  const threadRoot = useRef<HTMLDivElement | null>(null);
  const answerQuote = useAnswerQuote(threadRoot, !readOnly);
  const quoteNow = useRef(answerQuote.quote);
  quoteNow.current = answerQuote.quote;
  const answerSelection = useCallback(() => quoteNow.current, []);
  const conversationUi = useMemo<AskConversationUi>(() => ({
    pending: context,
    clearPending: onContextClear,
    contexts: asked,
    showContext: onShowContext,
    earlier,
    fork: onFork,
    openSide: onOpenSide,
    forget: onForgetMemory,
    memories,
    answerAction,
    answerSelection,
    offer: contextOffer,
  }), [context, onContextClear, asked, onShowContext, earlier, onFork, onOpenSide, onForgetMemory, memories, answerAction, answerSelection, contextOffer]);
  const agentName = () => agents?.find((agent) => agent.id === live.current.agentId)?.name || "";
  // 替用户发一句：常问、互动块里的 @ToAssistant、「让它修」。
  // 替用户发一句。输入框里有附件（截图）时走输入框发，图跟着这一问一起发（2026-11-29：截了图点「图里是什么」）。
  const send = useMemo(() => (text: string) => {
    const composer = runtime.thread.composer;
    if (composer.getState().attachments.length) {
      composer.setText(text);
      void composer.send();
      return;
    }
    runtime.thread.append({ role: "user", content: [{ type: "text", text }] });
  }, [runtime]);
  // Thread 要的几样（引用不变，免得它整个重画）。
  const threadComponents = useMemo(
    () => ({
      ToolFallback: ToolCard,
      ToolGroup: AskToolGroup,
      Indicator: Waiting,
      ComposerExtra: ComposerExtra,
      Welcome: makeWelcome(send),
      MessageFooter: makeMessageFooter(agentName, ConversationFooter),
      HistoryTop: EarlierHistory,
      ComposerTop: ComposerBars,
      UserMessageTop: QuestionContextTag,
      MessageAfter,
      prepareSend: answerQuote.prepareSend,
      UserText,
      readOnly,
    }),
    [agents, runtime, answerQuote.prepareSend, readOnly], // eslint-disable-line react-hooks/exhaustive-deps
  );
  // 宿主的「带上……」按钮、塞进来的附件（attach-tools.tsx）。
  const { attachUi, attachError } = useHostAttachments(runtime, attachTools, attachRequest);
  const pages = useMemo<AskPageJump | null>(() => (onJumpToPage ? { pageCount, jump: onJumpToPage } : null), [onJumpToPage, pageCount]);
  const citationHost = useCitationHost(citations);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      // 开着弹层（用量、更多设置）或「谁来答」弹窗时 Esc 只关它，不关窗。
      if (document.querySelector("[data-radix-popper-content-wrapper], .ask-answerer-dialog")) return;
      const typing = (event.target as HTMLElement | null)?.closest?.("textarea, input, select");
      if (typing && `${(typing as HTMLTextAreaElement).value || ""}`.trim()) return;
      event.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // 摆法（浮动 / 贴右边 / 放大）和记住它（use-window-layout.ts）。
  const layout = useWindowLayout(onLayout, dockTaken, dockInsets);
  const { mode, rect } = layout;
  // 太宽的公式、表格：缩一点放得下就缩，再宽就横着滚、给一个「放大看」（wide-blocks.ts）。
  const wideBlocks = useWideBlocks(threadRoot);
  useFocusMessage(threadRoot, props.focusMessage);
  const switchNote = useSwitchNote();
  const chooseAgent = useCallback((id: string) => {
    if (id !== live.current.agentId) {
      const name = agents?.find((entry) => entry.id === id)?.name || id;
      switchNote.show(shortAgentName(name));
    }
    setAgentId(id);
    saveWindowMemory({ agentId: id });
  }, [agents]); // eslint-disable-line react-hooks/exhaustive-deps
  // 输入框那一行 ACP 按钮弹窗里的 agent（agent-row.tsx、answerer-dialog.tsx）。
  const installUi = useMemo(() => (port.installAgent ? { installingId: installing && !installing.error ? installing.id : "", install: (agent: AskAgent) => void install(agent).then((ok) => ok && chooseAgent(agent.id)) } : {}), [port, installing, install, chooseAgent]);
  const agentsUi = useMemo<AskAgentsState | null>(() => (agents?.length ? { agents, agentId, onAgent: chooseAgent, ...installUi } : null), [agents, agentId, chooseAgent, installUi]);
  // 思考强度（ask.css 读 --ask-effort-color、data-effort）：开着时输入框一圈细边；思考按钮自己按档位上色（thinking-dial.tsx）。
  // 2026-11-28 收口回黑白纸墨：聊天区正中的彩色模型水印、输入框大片发光、窗口边发光都去掉了。
  const effort = currentEffort(config);
  const tint = (effort ? { "--ask-effort-color": effort.color } : {}) as CSSProperties;
  const hosted = mode === "dock" && Boolean(dockHost);

  const panel = (
      <section className="ask-panel" role="dialog" aria-label="提问" data-mode={mode} data-hosted={hosted ? "true" : undefined} data-readonly={readOnly ? "1" : undefined} data-effort={effort?.on ? "on" : "off"} style={tint}>
        <AskHeader
          title={title}
          actions={<><AskQuestionIndex thread={runtime.thread} root={threadRoot} contexts={asked} earlier={earlier} />{headerActions}</>}
          menu={headerMenu}
          mode={mode}
          onMode={layout.changeMode}
          onDelete={onDelete}
          onClose={onClose}
        />
        <AskPageContext.Provider value={pages}><AskCitationContext.Provider value={citationHost}>
          {loadError ? <p className="ask-error">列不出能用的 agent：{loadError}</p> : null}
          {installing ? <InstallNote installing={installing} onRetry={() => { const agent = agents?.find((entry) => entry.id === installing.id); if (agent) void install(agent); }} /> : null}
          {attachError ? <p className="ask-error" role="alert">{attachError}</p> : null}
          <AskConversationContext.Provider value={conversationUi}>
          <PermissionContext.Provider value={permissions}>
            <AskSendContext.Provider value={send}>
            <AskPhaseContext.Provider value={chat.phase}>
            <AskConfigContext.Provider value={configState}>
            <AskAgentsContext.Provider value={agentsUi}>
            <AttachToolsContext.Provider value={attachUi}>
            <NewConversationContext.Provider value={readOnly ? null : onNewConversation ?? null}>
            <AnswerQuoteProvider value={answerQuote.ui}>
            <AssistantRuntimeProvider runtime={runtime}>
              <PlanDataUI />
              <SubagentDataUI />
              <div className="ask-thread" ref={threadRoot}>
                {wideBlocks && mode !== "full" ? (
                  <Button className="ask-wide-open" title="有公式或表格太宽，要横着滚：放大窗口看" onClick={() => layout.changeMode("full")}>
                    <FullIcon {...SMALL_ICON} aria-hidden /> 放大看
                  </Button>
                ) : null}
                <Thread components={threadComponents} autoFocus />
              </div>
            </AssistantRuntimeProvider>
            </AnswerQuoteProvider>
            </NewConversationContext.Provider>
            </AttachToolsContext.Provider>
            </AskAgentsContext.Provider>
            </AskConfigContext.Provider>
            </AskPhaseContext.Provider>
            </AskSendContext.Provider>
          </PermissionContext.Provider>
          </AskConversationContext.Provider>
          <SwitchNote note={switchNote.note} carried={runtime.thread.getState().messages.length > 0} />
          {footer}
        </AskCitationContext.Provider></AskPageContext.Provider>
      </section>
  );

  // 贴右边、宿主给了停靠栏：画进去，是页面的一栏。
  if (hosted && dockHost) {
    return createPortal(<HostedDock width={rect.width} onResize={layout.resizeDock}>{panel}</HostedDock>, dockHost);
  }
  return (
    <Rnd
      className={`ask-window ask-window--${mode}`}
      position={{ x: rect.x, y: rect.y }}
      size={{ width: rect.width, height: rect.height }}
      minWidth={320}
      minHeight={280}
      bounds="window"
      dragHandleClassName="ask-head"
      cancel=".ask-head button, .ask-head select, .ask-head summary, .ask-head .ui-select, .ask-head-menu-body"
      disableDragging={mode !== "float"}
      enableResizing={mode === "full" ? false : mode === "dock" ? { left: true } : true}
      onDragStop={layout.onDragStop}
      onResizeStop={layout.onResizeStop}
    >
      {panel}
    </Rnd>
  );
}
