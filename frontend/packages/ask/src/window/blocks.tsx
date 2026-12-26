/** 提问窗往 assistant-ui 的 Thread 里塞的几块（AskWindow 用）：工具调用一行一个、工具分组的图标、计划、子 agent、
 * 「在想…」、回答底下的用量（图标）、空白时的几个常问。图标多、字少，细节放悬停提示。
 */
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ComponentType, type PropsWithChildren, type ReactElement } from "react";
import { SimpleImageAttachmentAdapter, useAuiState, type DataMessagePartProps, type ToolCallMessagePartProps } from "@assistant-ui/react";
import { ArrowDownIcon, ArrowUpIcon, BookIcon, CacheReadIcon, CacheWriteIcon, ChartIcon, ClockIcon, CloseIcon, ContextIcon, CostIcon, DeepIcon, DoneIcon, EditIcon, SumIcon, HtmlPageIcon, ITEM_ICON, LoadingIcon, LookIcon, ModelIcon, PictureIcon, SMALL_ICON, SearchIcon, SpeedIcon, TerminalIcon, TimerIcon, ToolIcon, TraceIcon, TranslatedIcon, type Icon as IconType } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import { turnFooterItems, type AskSubagent, type AskToolCall, type AskTurn, type FooterItem } from "../acp/parts.js";
import type { AskContext } from "../contract.js";
import { AskPageText } from "./AskPageLink.js";
import { EditConfirm, EditDiff } from "./edit-diff.js";
import { QuestionToolCard, toolQuestions } from "./question-tool.js";
import { AskSendContext } from "./ask-send.js";
import { AskConversationContext } from "./conversation.js";
import { BrandIcon, brandFor } from "./BrandIcon.js";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/shadcn/popover.js";
import type { PermissionStore } from "../acp/adapter.js";
import { ToolFallback } from "../ui/elements/tool-fallback.aui.js";
import { ToolGroupContent, ToolGroupRoot, ToolGroupTrigger } from "../ui/elements/tool-group.aui.js";
import { TodoList, type TodoItem } from "../ui/elements/todo-list.js";
import { AgentStatus, type AgentState } from "../ui/elements/agent-status.js";
import type { ThreadGroupPart } from "../ui/elements/thread.aui.js";

export const PermissionContext = createContext<PermissionStore | null>(null);

const ACP_TO_AUI_KIND: Record<string, string> = {
  allow_once: "allow-once",
  allow_always: "allow-always",
  reject_once: "reject-once",
  reject_always: "reject-always",
};


/** ACP 工具的 kind → 图标。自带 agent 的「看第 N 页的图」也是 fetch，看标题里有没有「页」。 */
export function toolIcon(kind: string, title: string): IconType {
  switch (kind) {
    case "read": return BookIcon;
    case "search": return SearchIcon;
    case "fetch": return /页/.test(title) ? LookIcon : HtmlPageIcon;
    case "edit": return EditIcon;
    case "execute": return TerminalIcon;
    case "think": return DeepIcon;
    default: return ToolIcon;
  }
}

function seconds(timing: AskToolCall["timing"]): string {
  if (!timing || timing.completedAt === undefined) return "";
  const value = (timing.completedAt - timing.startedAt) / 1000;
  return `${value < 10 ? value.toFixed(1) : Math.round(value)}s`;
}

/**
 * 工具调用：一行——图标、标题（页码能点）、结果摘要、状态、用时；点开看结果全文和参数。
 * 等许可的还是用 assistant-ui 官方的 ToolFallback（它的许可界面），ACP 的选项换成它认的写法。
 */
export function ToolCard(props: ToolCallMessagePartProps): ReactElement {
  const artifact = (props.artifact || {}) as AskToolCall["artifact"];
  const timing = (props as unknown as { timing?: AskToolCall["timing"] }).timing;
  const store = useContext(PermissionContext);
  useSyncExternalStore(store?.subscribe ?? (() => () => {}), store?.snapshot ?? (() => 0));
  const pending = store?.get(props.toolCallId);
  const title = artifact.title || props.toolName;
  // 改译文要用户点头（后端控制树经桥问，2026-11-29）：自己的卡片，画「原来 → 改成」。
  if (pending && artifact.diffs?.length) {
    return (
      <EditConfirm
        title={title}
        edits={artifact.diffs}
        options={pending.request.options}
        onChoose={(optionId) => pending.resolve({ outcome: { outcome: "selected", optionId } })}
      />
    );
  }
  if (pending) {
    const approval = {
      id: props.toolCallId,
      prompt: title,
      options: pending.request.options.map((option) => ({ id: option.optionId, kind: ACP_TO_AUI_KIND[option.kind] || option.kind, label: option.name })),
    };
    const respondToApproval = async (response: { optionId?: string; approved?: boolean }) => {
      const options = pending.request.options;
      const chosen = response.optionId
        ? options.find((option) => option.optionId === response.optionId)
        : options.find((option) => (response.approved ? option.kind.startsWith("allow") : option.kind.startsWith("reject")));
      pending.resolve(chosen ? { outcome: { outcome: "selected", optionId: chosen.optionId } } : { outcome: { outcome: "cancelled" } });
    };
    return (
      <ToolFallback
        {...props}
        toolName={title}
        status={{ type: "requires-action", reason: "interrupt" } as never}
        argsText={props.argsText && props.argsText !== "{}" ? props.argsText : ""}
        approval={approval as never}
        respondToApproval={respondToApproval as never}
      />
    );
  }
  const Icon = toolIcon(artifact.kind || "", title);
  const status = artifact.status || "pending";
  const output = artifact.output || "";
  // agent 自己的「问用户」工具（OpenCode question、Claude Code AskUserQuestion）：画成「AI 想问你」，点选项当下一句发。
  const questions = toolQuestions((props as { args?: unknown }).args, props.argsText);
  if (questions) return <QuestionToolCard questions={questions} output={output} />;
  // 摘要取第一行有字的（工具回 JSON 时第一行只是「{」）。
  const summary = output.split("\n").find((line) => /[\p{L}\p{N}]/u.test(line)) || "";
  const where = artifact.locations?.length ? artifact.locations.join("、") : "";
  const args = props.argsText && props.argsText !== "{}" ? props.argsText : "";
  const detail = [output, where, args].filter(Boolean).join("\n\n");
  return (
    <details className="ask-tool" data-status={status}>
      <summary title={title}>
        <Icon {...ITEM_ICON} className="ask-tool-icon" aria-hidden />
        <span className="ask-tool-title"><AskPageText text={title} /></span>
        {summary && summary !== title ? <span className="ask-tool-sum"><AskPageText text={summary} /></span> : null}
        <span className="ask-tool-state" aria-label={status === "failed" ? "失败" : status === "completed" ? "完成" : "进行中"}>
          {status === "failed" ? <CloseIcon {...SMALL_ICON} aria-hidden /> : status === "completed" ? <DoneIcon {...SMALL_ICON} aria-hidden /> : <LoadingIcon {...SMALL_ICON} className="ask-spin" aria-hidden />}
        </span>
        {seconds(timing) ? <span className="ask-tool-time">{seconds(timing)}</span> : null}
      </summary>
      {artifact.diffs?.length ? <EditDiff edits={artifact.diffs} /> : detail ? <pre className="ask-tool-detail">{detail}</pre> : null}
    </details>
  );
}

/** 工具分组的标题：用到的几种工具的图标、次数；正在跑的写它的标题。 */
export function AskToolGroup({ group, children }: PropsWithChildren<{ group: ThreadGroupPart }>): ReactElement {
  const parts = useAuiState((state) => state.message.parts) as readonly { type: string; artifact?: AskToolCall["artifact"]; toolName?: string; args?: unknown; argsText?: string }[];
  const [open, setOpen] = useState(false);
  const tools = group.indices.map((index) => parts[index]).filter((part) => part?.type === "tool-call");
  const running = group.status.type === "running";
  const current = running ? tools.find((part) => part.artifact?.status !== "completed" && part.artifact?.status !== "failed") || tools[tools.length - 1] : null;
  const kinds = [...new Map(tools.map((part) => {
    const title = part.artifact?.title || part.toolName || "";
    const Icon = toolIcon(part.artifact?.kind || "", title);
    return [Icon, Icon] as const;
  })).values()].slice(0, 4);
  // 只有一个工具（子 agent、计划夹在中间时 assistant-ui 会把每个工具单独分一组）：直接画那一行，不套一层「用了 1 个工具」。
  if (tools.length <= 1) return <>{children}</>;
  const text = current?.artifact?.title || current?.toolName || "";
  const label = (
    <span className="ask-toolgroup" title={`用了 ${tools.length} 个工具`}>
      {kinds.map((Icon, index) => <Icon key={index} size={13} aria-hidden />)}
      {text ? <span className="ask-toolgroup-text">{text}</span> : null}
      {tools.length > 1 ? <span className="ask-toolgroup-count">×{tools.length}</span> : null}
    </span>
  );
  return (
    // 里面有 agent 问用户的问题：一直开着，问题不藏进「×N」里。
    <ToolGroupRoot variant="ghost" open={open || group.counts.requiresAction > 0 || tools.some((part) => toolQuestions(part.args, part.argsText))} onOpenChange={setOpen}>
      <ToolGroupTrigger count={tools.length} active={running} label={label} />
      <ToolGroupContent>{children}</ToolGroupContent>
    </ToolGroupRoot>
  );
}

const PLAN_STATUS: Record<string, TodoItem["status"]> = { pending: "pending", in_progress: "active", completed: "done" };

/** 计划（ACP plan，整份替换）：assistant-ui 官方的 TodoList（每项状态图标、进度「1/3」、新项进场动画）。 */
export function PlanBlock({ data }: DataMessagePartProps<{ entries: { content: string; status: string }[] }>): ReactElement {
  const items: TodoItem[] = data.entries.map((entry, index) => ({ id: `${index}`, text: entry.content, status: PLAN_STATUS[entry.status] || "pending" }));
  return <TodoList className="ask-plan" items={items} title="计划" maxVisible={6} />;
}

/** 子 agent（ACP subagent_update）：assistant-ui 官方的 AgentStatus（小胶囊：进行中 / 等着 / 完成 / 失败）。 */
export function SubagentBlock({ data }: DataMessagePartProps<AskSubagent>): ReactElement {
  const state: AgentState = data.state === "idle" || data.state === "done" || data.state === "completed"
    ? "done"
    : data.state === "failed" || data.state === "error"
      ? "failed"
      : data.state === "waiting" || data.state === "paused"
        ? "waiting"
        : "working";
  return (
    <div className="ask-subagent">
      <AgentStatus state={state} trailing={null} label={data.description ? `${data.title} · ${data.description}` : data.title} />
    </div>
  );
}

export { ASK_SLOW_HINT_MS, AskPhaseContext, Waiting } from "./waiting.js";

/** 自带 agent 只认 png / jpeg / webp / gif，单张最好 4MB 以内（Anthropic 单张约 5MB 上限，一条 WebSocket 消息最大 32MB；后端 11-26 说的）。 */
export const ASK_IMAGE_TYPES = "image/png,image/jpeg,image/webp,image/gif";
export const ASK_IMAGE_MAX_BYTES = 4 * 1024 * 1024;

export class AskImageAttachmentAdapter extends SimpleImageAttachmentAdapter {
  public override accept = ASK_IMAGE_TYPES;

  public override async add(state: { file: File }) {
    if (!ASK_IMAGE_TYPES.split(",").includes(state.file.type)) throw new Error("只能贴 PNG、JPEG、WebP、GIF 图片");
    if (state.file.size > ASK_IMAGE_MAX_BYTES) throw new Error("图片太大（超过 4MB），先压一下再贴");
    return super.add(state);
  }
}

const FOOTER_ICONS: Record<FooterItem["key"], IconType> = {
  model: ModelIcon,
  input: ArrowUpIcon,
  output: ArrowDownIcon,
  cacheRead: CacheReadIcon,
  cacheWrite: CacheWriteIcon,
  context: ContextIcon,
  cost: CostIcon,
  speed: SpeedIcon,
  firstToken: TimerIcon,
  elapsed: ClockIcon,
};

/** 回答底下的用量（Thread 的 MessageFooter 插槽，和复制、重新回答在同一排）：只一个图标，点开看模型、token、缓存、速度、用时。Extra 跟在后面（深挖……）。 */
export function makeMessageFooter(agentName: () => string, Extra?: ComponentType) {
  return function MessageFooter(): ReactElement | null {
    const custom = useAuiState((state) => state.message.metadata?.custom) as { turn?: AskTurn; endedAt?: number } | undefined;
    const items = custom?.turn ? turnFooterItems(custom.turn, custom.endedAt ?? null, agentName()) : [];
    const extra = Extra ? <Extra /> : null;
    if (!items.length) return extra;
    const model = items.find((item) => item.key === "model");
    const elapsed = items.find((item) => item.key === "elapsed");
    return (
      <>
      <Popover>
        <PopoverTrigger className="ask-icon ask-usage-trigger" aria-label="这一轮的用量" title={["用量", model?.title, elapsed?.title].filter(Boolean).join(" · ")}>
          {/* 2026-11-28 收口回黑白：不再用模型厂商的彩色标志，一个灰的图标；哪个模型写在点开的小表里。 */}
          <TraceIcon {...ITEM_ICON} aria-hidden />
        </PopoverTrigger>
        <PopoverContent align="start" side="top" className="ask-usage-panel">
          {items.map((item) => {
            const Icon = FOOTER_ICONS[item.key];
            return (
              <div key={item.key} className="ask-usage-row" data-key={item.key}>
                {item.key === "model" ? <BrandIcon brand={brandFor(item.text, item.title)} size={13} /> : <Icon {...ITEM_ICON} aria-hidden />}
                <span>{item.title}</span>
              </div>
            );
          })}
        </PopoverContent>
      </Popover>
      {extra}
      </>
    );
  };
}

export type Starter = { icon: IconType; text: string; prompt: string };

const PARAGRAPH: Starter = { icon: BookIcon, text: "讲讲这段", prompt: "用中文讲讲这一段在说什么。" };
const DERIVE: Starter = { icon: SumIcon, text: "式子怎么来的", prompt: "这里的式子是怎么推出来的？一步一步写。" };
const CHECK_TRANSLATION: Starter = { icon: TranslatedIcon, text: "译文准不准", prompt: "对照原文看看这段译文准不准，哪里要改。" };
const PICTURE: Starter = { icon: PictureIcon, text: "图里是什么", prompt: "这张图里是什么？讲讲关键的地方。" };
const PAGE: Starter = { icon: BookIcon, text: "讲讲这页", prompt: "用中文讲讲这一页在说什么。" };
const PAGE_FIGURES: Starter = { icon: ChartIcon, text: "这页的图表", prompt: "这一页的图、表各说明了什么？" };

/**
 * 常问按当时带的东西换（2026-11-29，以前写死三句）：输入框里有图（截了一块、带上这一页）先问图；带着一段字是讲讲、推式子，
 * 有译文才问译文准不准（只看原文、没翻译的书不出）；只带着页码（没选字）问这一页。最多三个，一行放得下。
 */
export function startersFor(pending: AskContext | null, hasImage: boolean): Starter[] {
  const quote = pending?.quote;
  const text = Boolean(quote?.selection || quote?.source);
  const list: Starter[] = [];
  if (hasImage) list.push(PICTURE);
  if (text || quote?.translated) {
    list.push(PARAGRAPH, DERIVE);
    if (text && quote?.translated) list.push(CHECK_TRANSLATION);
  } else {
    list.push(PAGE, PAGE_FIGURES);
  }
  return list.slice(0, 3);
}

function StarterButtons({ send, starters }: { send: (text: string) => void; starters: readonly Starter[] }): ReactElement {
  return (
    <>
      {starters.map(({ icon: Icon, text, prompt }) => (
        <Button key={text} className="ask-starter" title={prompt} onClick={() => send(prompt)}>
          <Icon {...ITEM_ICON} aria-hidden />
          {text}
        </Button>
      ))}
    </>
  );
}

/**
 * 输入框上面、出处下面的一排常问（2026-11-27）：带着书上的一处（刚右键「问这段」、窗口开着时新选了字）、输入框空着、没在答时才有，
 * 点一下带这处直接问，问完出处清掉、这排跟着没了。对话一直延续（主对话），空白时的常问只在第一次看得到，所以挪到这里。
 */
export function PendingStarters(): ReactElement | null {
  const { pending, starters: hosts } = useContext(AskConversationContext);
  const send = useContext(AskSendContext);
  const empty = useAuiState((state) => !state.composer.text.trim());
  const hasImage = useAuiState((state) => state.composer.attachments.some((attachment) => attachment.type === "image"));
  const running = useAuiState((state) => state.thread.isRunning);
  // 只带着页码（没选字，2026-11-29 起一直有）不出这一排：省地方，空对话时下面的欢迎处有。
  const hasQuote = Boolean(pending?.quote);
  if (!(hasQuote || hasImage) || !send || !empty || running) return null;
  return (
    <div className="ask-starters ask-pending-starters" role="group" aria-label="常问">
      <StarterButtons send={send} starters={startersFor(pending, hasImage)} />
      {hosts?.map(({ key, label, title, run }) => <Button key={key} className="ask-starter" title={title} onClick={run}>{label}</Button>)}
    </div>
  );
}

export function makeWelcome(send: (text: string) => void) {
  return function Welcome(): ReactElement | null {
    // 带着出处时常问在输入框上面（PendingStarters），这里不再重复一排。
    const { pending } = useContext(AskConversationContext);
    if (pending?.quote) return null;
    return (
      <div className="ask-starters">
        <StarterButtons send={send} starters={startersFor(pending, false)} />
      </div>
    );
  };
}
