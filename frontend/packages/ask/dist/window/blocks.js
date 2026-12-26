import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** 提问窗往 assistant-ui 的 Thread 里塞的几块（AskWindow 用）：工具调用一行一个、工具分组的图标、计划、子 agent、
 * 「在想…」、回答底下的用量（图标）、空白时的几个常问。图标多、字少，细节放悬停提示。
 */
import { createContext, useContext, useState, useSyncExternalStore } from "react";
import { SimpleImageAttachmentAdapter, useAuiState } from "@assistant-ui/react";
import { ArrowDownIcon, ArrowUpIcon, BookIcon, CacheReadIcon, CacheWriteIcon, ChartIcon, ClockIcon, CloseIcon, ContextIcon, CostIcon, DeepIcon, DoneIcon, EditIcon, SumIcon, HtmlPageIcon, ITEM_ICON, LoadingIcon, LookIcon, ModelIcon, PictureIcon, SMALL_ICON, SearchIcon, SpeedIcon, TerminalIcon, TimerIcon, ToolIcon, TraceIcon, TranslatedIcon } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";
import { turnFooterItems } from "../acp/parts.js";
import { AskPageText } from "./AskPageLink.js";
import { EditConfirm, EditDiff } from "./edit-diff.js";
import { QuestionToolCard, toolQuestions } from "./question-tool.js";
import { AskSendContext } from "./ask-send.js";
import { AskConversationContext } from "./conversation.js";
import { BrandIcon, brandFor } from "./BrandIcon.js";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/shadcn/popover.js";
import { ToolFallback } from "../ui/elements/tool-fallback.aui.js";
import { ToolGroupContent, ToolGroupRoot, ToolGroupTrigger } from "../ui/elements/tool-group.aui.js";
import { TodoList } from "../ui/elements/todo-list.js";
import { AgentStatus } from "../ui/elements/agent-status.js";
export const PermissionContext = createContext(null);
const ACP_TO_AUI_KIND = {
    allow_once: "allow-once",
    allow_always: "allow-always",
    reject_once: "reject-once",
    reject_always: "reject-always",
};
/** ACP 工具的 kind → 图标。自带 agent 的「看第 N 页的图」也是 fetch，看标题里有没有「页」。 */
export function toolIcon(kind, title) {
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
function seconds(timing) {
    if (!timing || timing.completedAt === undefined)
        return "";
    const value = (timing.completedAt - timing.startedAt) / 1000;
    return `${value < 10 ? value.toFixed(1) : Math.round(value)}s`;
}
/**
 * 工具调用：一行——图标、标题（页码能点）、结果摘要、状态、用时；点开看结果全文和参数。
 * 等许可的还是用 assistant-ui 官方的 ToolFallback（它的许可界面），ACP 的选项换成它认的写法。
 */
export function ToolCard(props) {
    const artifact = (props.artifact || {});
    const timing = props.timing;
    const store = useContext(PermissionContext);
    useSyncExternalStore(store?.subscribe ?? (() => () => { }), store?.snapshot ?? (() => 0));
    const pending = store?.get(props.toolCallId);
    const title = artifact.title || props.toolName;
    // 改译文要用户点头（后端控制树经桥问，2026-11-29）：自己的卡片，画「原来 → 改成」。
    if (pending && artifact.diffs?.length) {
        return (_jsx(EditConfirm, { title: title, edits: artifact.diffs, options: pending.request.options, onChoose: (optionId) => pending.resolve({ outcome: { outcome: "selected", optionId } }) }));
    }
    if (pending) {
        const approval = {
            id: props.toolCallId,
            prompt: title,
            options: pending.request.options.map((option) => ({ id: option.optionId, kind: ACP_TO_AUI_KIND[option.kind] || option.kind, label: option.name })),
        };
        const respondToApproval = async (response) => {
            const options = pending.request.options;
            const chosen = response.optionId
                ? options.find((option) => option.optionId === response.optionId)
                : options.find((option) => (response.approved ? option.kind.startsWith("allow") : option.kind.startsWith("reject")));
            pending.resolve(chosen ? { outcome: { outcome: "selected", optionId: chosen.optionId } } : { outcome: { outcome: "cancelled" } });
        };
        return (_jsx(ToolFallback, { ...props, toolName: title, status: { type: "requires-action", reason: "interrupt" }, argsText: props.argsText && props.argsText !== "{}" ? props.argsText : "", approval: approval, respondToApproval: respondToApproval }));
    }
    const Icon = toolIcon(artifact.kind || "", title);
    const status = artifact.status || "pending";
    const output = artifact.output || "";
    // agent 自己的「问用户」工具（OpenCode question、Claude Code AskUserQuestion）：画成「AI 想问你」，点选项当下一句发。
    const questions = toolQuestions(props.args, props.argsText);
    if (questions)
        return _jsx(QuestionToolCard, { questions: questions, output: output });
    // 摘要取第一行有字的（工具回 JSON 时第一行只是「{」）。
    const summary = output.split("\n").find((line) => /[\p{L}\p{N}]/u.test(line)) || "";
    const where = artifact.locations?.length ? artifact.locations.join("、") : "";
    const args = props.argsText && props.argsText !== "{}" ? props.argsText : "";
    const detail = [output, where, args].filter(Boolean).join("\n\n");
    return (_jsxs("details", { className: "ask-tool", "data-status": status, children: [_jsxs("summary", { title: title, children: [_jsx(Icon, { ...ITEM_ICON, className: "ask-tool-icon", "aria-hidden": true }), _jsx("span", { className: "ask-tool-title", children: _jsx(AskPageText, { text: title }) }), summary && summary !== title ? _jsx("span", { className: "ask-tool-sum", children: _jsx(AskPageText, { text: summary }) }) : null, _jsx("span", { className: "ask-tool-state", "aria-label": status === "failed" ? "失败" : status === "completed" ? "完成" : "进行中", children: status === "failed" ? _jsx(CloseIcon, { ...SMALL_ICON, "aria-hidden": true }) : status === "completed" ? _jsx(DoneIcon, { ...SMALL_ICON, "aria-hidden": true }) : _jsx(LoadingIcon, { ...SMALL_ICON, className: "ask-spin", "aria-hidden": true }) }), seconds(timing) ? _jsx("span", { className: "ask-tool-time", children: seconds(timing) }) : null] }), artifact.diffs?.length ? _jsx(EditDiff, { edits: artifact.diffs }) : detail ? _jsx("pre", { className: "ask-tool-detail", children: detail }) : null] }));
}
/** 工具分组的标题：用到的几种工具的图标、次数；正在跑的写它的标题。 */
export function AskToolGroup({ group, children }) {
    const parts = useAuiState((state) => state.message.parts);
    const [open, setOpen] = useState(false);
    const tools = group.indices.map((index) => parts[index]).filter((part) => part?.type === "tool-call");
    const running = group.status.type === "running";
    const current = running ? tools.find((part) => part.artifact?.status !== "completed" && part.artifact?.status !== "failed") || tools[tools.length - 1] : null;
    const kinds = [...new Map(tools.map((part) => {
            const title = part.artifact?.title || part.toolName || "";
            const Icon = toolIcon(part.artifact?.kind || "", title);
            return [Icon, Icon];
        })).values()].slice(0, 4);
    // 只有一个工具（子 agent、计划夹在中间时 assistant-ui 会把每个工具单独分一组）：直接画那一行，不套一层「用了 1 个工具」。
    if (tools.length <= 1)
        return _jsx(_Fragment, { children: children });
    const text = current?.artifact?.title || current?.toolName || "";
    const label = (_jsxs("span", { className: "ask-toolgroup", title: `用了 ${tools.length} 个工具`, children: [kinds.map((Icon, index) => _jsx(Icon, { size: 13, "aria-hidden": true }, index)), text ? _jsx("span", { className: "ask-toolgroup-text", children: text }) : null, tools.length > 1 ? _jsxs("span", { className: "ask-toolgroup-count", children: ["\u00D7", tools.length] }) : null] }));
    return (_jsxs(ToolGroupRoot, { variant: "ghost", open: open || group.counts.requiresAction > 0 || tools.some((part) => toolQuestions(part.args, part.argsText)), onOpenChange: setOpen, children: [_jsx(ToolGroupTrigger, { count: tools.length, active: running, label: label }), _jsx(ToolGroupContent, { children: children })] }));
}
const PLAN_STATUS = { pending: "pending", in_progress: "active", completed: "done" };
/** 计划（ACP plan，整份替换）：assistant-ui 官方的 TodoList（每项状态图标、进度「1/3」、新项进场动画）。 */
export function PlanBlock({ data }) {
    const items = data.entries.map((entry, index) => ({ id: `${index}`, text: entry.content, status: PLAN_STATUS[entry.status] || "pending" }));
    return _jsx(TodoList, { className: "ask-plan", items: items, title: "\u8BA1\u5212", maxVisible: 6 });
}
/** 子 agent（ACP subagent_update）：assistant-ui 官方的 AgentStatus（小胶囊：进行中 / 等着 / 完成 / 失败）。 */
export function SubagentBlock({ data }) {
    const state = data.state === "idle" || data.state === "done" || data.state === "completed"
        ? "done"
        : data.state === "failed" || data.state === "error"
            ? "failed"
            : data.state === "waiting" || data.state === "paused"
                ? "waiting"
                : "working";
    return (_jsx("div", { className: "ask-subagent", children: _jsx(AgentStatus, { state: state, trailing: null, label: data.description ? `${data.title} · ${data.description}` : data.title }) }));
}
export { ASK_SLOW_HINT_MS, AskPhaseContext, Waiting } from "./waiting.js";
/** 自带 agent 只认 png / jpeg / webp / gif，单张最好 4MB 以内（Anthropic 单张约 5MB 上限，一条 WebSocket 消息最大 32MB；后端 11-26 说的）。 */
export const ASK_IMAGE_TYPES = "image/png,image/jpeg,image/webp,image/gif";
export const ASK_IMAGE_MAX_BYTES = 4 * 1024 * 1024;
export class AskImageAttachmentAdapter extends SimpleImageAttachmentAdapter {
    accept = ASK_IMAGE_TYPES;
    async add(state) {
        if (!ASK_IMAGE_TYPES.split(",").includes(state.file.type))
            throw new Error("只能贴 PNG、JPEG、WebP、GIF 图片");
        if (state.file.size > ASK_IMAGE_MAX_BYTES)
            throw new Error("图片太大（超过 4MB），先压一下再贴");
        return super.add(state);
    }
}
const FOOTER_ICONS = {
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
export function makeMessageFooter(agentName, Extra) {
    return function MessageFooter() {
        const custom = useAuiState((state) => state.message.metadata?.custom);
        const items = custom?.turn ? turnFooterItems(custom.turn, custom.endedAt ?? null, agentName()) : [];
        const extra = Extra ? _jsx(Extra, {}) : null;
        if (!items.length)
            return extra;
        const model = items.find((item) => item.key === "model");
        const elapsed = items.find((item) => item.key === "elapsed");
        return (_jsxs(_Fragment, { children: [_jsxs(Popover, { children: [_jsx(PopoverTrigger, { className: "ask-icon ask-usage-trigger", "aria-label": "\u8FD9\u4E00\u8F6E\u7684\u7528\u91CF", title: ["用量", model?.title, elapsed?.title].filter(Boolean).join(" · "), children: _jsx(TraceIcon, { ...ITEM_ICON, "aria-hidden": true }) }), _jsx(PopoverContent, { align: "start", side: "top", className: "ask-usage-panel", children: items.map((item) => {
                                const Icon = FOOTER_ICONS[item.key];
                                return (_jsxs("div", { className: "ask-usage-row", "data-key": item.key, children: [item.key === "model" ? _jsx(BrandIcon, { brand: brandFor(item.text, item.title), size: 13 }) : _jsx(Icon, { ...ITEM_ICON, "aria-hidden": true }), _jsx("span", { children: item.title })] }, item.key));
                            }) })] }), extra] }));
    };
}
const PARAGRAPH = { icon: BookIcon, text: "讲讲这段", prompt: "用中文讲讲这一段在说什么。" };
const DERIVE = { icon: SumIcon, text: "式子怎么来的", prompt: "这里的式子是怎么推出来的？一步一步写。" };
const CHECK_TRANSLATION = { icon: TranslatedIcon, text: "译文准不准", prompt: "对照原文看看这段译文准不准，哪里要改。" };
const PICTURE = { icon: PictureIcon, text: "图里是什么", prompt: "这张图里是什么？讲讲关键的地方。" };
const PAGE = { icon: BookIcon, text: "讲讲这页", prompt: "用中文讲讲这一页在说什么。" };
const PAGE_FIGURES = { icon: ChartIcon, text: "这页的图表", prompt: "这一页的图、表各说明了什么？" };
/**
 * 常问按当时带的东西换（2026-11-29，以前写死三句）：输入框里有图（截了一块、带上这一页）先问图；带着一段字是讲讲、推式子，
 * 有译文才问译文准不准（只看原文、没翻译的书不出）；只带着页码（没选字）问这一页。最多三个，一行放得下。
 */
export function startersFor(pending, hasImage) {
    const quote = pending?.quote;
    const text = Boolean(quote?.selection || quote?.source);
    const list = [];
    if (hasImage)
        list.push(PICTURE);
    if (text || quote?.translated) {
        list.push(PARAGRAPH, DERIVE);
        if (text && quote?.translated)
            list.push(CHECK_TRANSLATION);
    }
    else {
        list.push(PAGE, PAGE_FIGURES);
    }
    return list.slice(0, 3);
}
function StarterButtons({ send, starters }) {
    return (_jsx(_Fragment, { children: starters.map(({ icon: Icon, text, prompt }) => (_jsxs(Button, { className: "ask-starter", title: prompt, onClick: () => send(prompt), children: [_jsx(Icon, { ...ITEM_ICON, "aria-hidden": true }), text] }, text))) }));
}
/**
 * 输入框上面、出处下面的一排常问（2026-11-27）：带着书上的一处（刚右键「问这段」、窗口开着时新选了字）、输入框空着、没在答时才有，
 * 点一下带这处直接问，问完出处清掉、这排跟着没了。对话一直延续（主对话），空白时的常问只在第一次看得到，所以挪到这里。
 */
export function PendingStarters() {
    const { pending, starters: hosts } = useContext(AskConversationContext);
    const send = useContext(AskSendContext);
    const empty = useAuiState((state) => !state.composer.text.trim());
    const hasImage = useAuiState((state) => state.composer.attachments.some((attachment) => attachment.type === "image"));
    const running = useAuiState((state) => state.thread.isRunning);
    // 只带着页码（没选字，2026-11-29 起一直有）不出这一排：省地方，空对话时下面的欢迎处有。
    const hasQuote = Boolean(pending?.quote);
    if (!(hasQuote || hasImage) || !send || !empty || running)
        return null;
    return (_jsxs("div", { className: "ask-starters ask-pending-starters", role: "group", "aria-label": "\u5E38\u95EE", children: [_jsx(StarterButtons, { send: send, starters: startersFor(pending, hasImage) }), hosts?.map(({ key, label, title, run }) => _jsx(Button, { className: "ask-starter", title: title, onClick: run, children: label }, key))] }));
}
export function makeWelcome(send) {
    return function Welcome() {
        // 带着出处时常问在输入框上面（PendingStarters），这里不再重复一排。
        const { pending } = useContext(AskConversationContext);
        if (pending?.quote)
            return null;
        return (_jsx("div", { className: "ask-starters", children: _jsx(StarterButtons, { send: send, starters: startersFor(pending, false) }) }));
    };
}
