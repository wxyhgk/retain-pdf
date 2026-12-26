import type { ReactNode } from "react";
import type { AskAnswerAction, AskAttachTool, AskContext, AskContextOffer, AskHostStarter, AskMemoryNotice, AskMessage, AskMessageContext, AskPort, AskTurnRecord } from "../contract.js";
import type { AskLiveSettled } from "../live/types.js";
import type { AskCitations } from "./AskCitation.js";
import type { AskWindowMode } from "./AskHeader.js";
import type { AskHeaderMenuItem } from "./head-menu.js";
import type { AskMarginPlace } from "./margin-thread.js";
import type { AskProgress } from "./use-progress.js";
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
    /** 对话下面、输入框外面多放的一条（副对话的「结束」；写在页边时也画）。 */
    footer?: ReactNode;
    /** 点问题上面的小标签：回到问的那一处。 */
    onShowContext?: (context: AskMessageContext) => void;
    /** 之前的问答（宿主存的），接着显示。port.live 时可以随时换（读了更早的、存好了新的），窗口跟着画；不然只看刚打开时的。 */
    initialMessages?: readonly AskMessage[];
    /** 「看更早的」：宿主再取一页、换掉 initialMessages（没有 port.live 时要重开窗口）。没有更早的给 null。 */
    earlier?: {
        loading: boolean;
        load: () => void;
    } | null;
    /** 每答完一轮：这一轮交出去追加（问题、回答、出处、记下的记忆）。 */
    onTurn?: (turn: AskTurnRecord) => void;
    /** 后端托管的会话（port.live）：一轮结束了，后端已经存好——宿主去读新的消息、换掉 initialMessages（窗口不用重开）。用它就不调 onTurn、onTurnDone。 */
    onSettled?: (turn: AskLiveSettled) => void;
    /** 后端托管的会话：库里有窗口没看到的（别的窗口问的、断开时答完的），宿主重读一次。 */
    onStale?: () => void;
    /** 后端托管的会话：前文太长了，宿主让后端压缩。 */
    onCompactionDue?: () => void;
    /** 每答完一轮：整段问答交出去存（按书存问答记录的老用法）。sessionId 是答这一轮的 ACP 会话。 */
    onTurnDone?: (messages: AskMessage[], agentId: string, sessionId?: string) => void;
    /** 「深挖」：从这条回答开副对话。不给就没有这个按钮。 */
    onFork?: (message: {
        id?: string;
        text: string;
    }) => void;
    /** 结论卡片上的「看副对话」。 */
    onOpenSide?: (sideId: string) => void;
    /** 「已记住」的撤销。不给就不能撤销。 */
    onForgetMemory?: (memoryId: string) => Promise<void>;
    /** 改了一条已经发过的问 / 重新回答（窗口里的编号）：宿主先作废它和之后的，返回那一问原来的出处。不给就照旧只在窗口里分叉。 */
    onRewrite?: (questionId: string) => Promise<AskContext | null | void>;
    /** 宿主事后查到的「已记住」（按 onTurn 交出的 answerId）：agent 不在工具卡片 _meta 里报记忆时用。 */
    memories?: ReadonlyMap<string, readonly AskMemoryNotice[]>;
    /** 写了没发的按这个编号记在本机浏览器里，刷新、关页再回来还在输入框里（一个对话一个编号）。不给就不记。 */
    draftKey?: string;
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
    focusMessage?: {
        id: string;
        serial: number;
    } | null;
    renewSession?: number;
    /** 输入框那一行宿主加的「带上……」按钮（阅读页：带上这一页的截图）。 */
    attachTools?: readonly AskAttachTool[];
    /** 宿主从外面塞进来的附件（框选截图）：id 变了就加进输入框。 */
    attachRequest?: {
        id: number;
        files: readonly File[];
    } | null;
    /** 回答底下宿主加的动作（阅读页：「改这段译文」），只出在问题带着出处、宿主认这处的回答下面。 */
    answerAction?: AskAnswerAction | readonly AskAnswerAction[];
    /** 窗口摆法变了（贴右边时宽多少）：宿主据此给书页让出右边（不盖字）。 */
    onLayout?: (layout: {
        mode: AskWindowMode;
        width: number;
    }) => void;
    /** 写在页边（阅读页的旁注那一列）：给了就不画成一栏；host 是 null（那一页滚远了、收起来了）时什么都不画，会话照旧开着。 */
    margin?: AskMarginPlace | null;
    /** 在答没在答、最后问的是哪句（收起来以后宿主画那一条用）。 */
    onProgress?: (progress: AskProgress) => void;
    /** 宿主多给的常问（阅读页「考考我」），跟在「讲讲这段」那几个后面。 */
    starters?: readonly AskHostStarter[];
    /** 宿主的停靠栏（阅读页 .reader-dock 里那一格）：窗口画进去，是页面的一栏；不给就贴着窗口右边。 */
    dockHost?: HTMLElement | null;
    /** 输入框那一排最右边的「开个新对话」（2026-12-04 从阅读页标题栏菜单挪下来）：宿主收起现在这段、换个新的。不给就没有。 */
    onNewConversation?: () => Promise<void> | void;
};
