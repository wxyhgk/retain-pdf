// 提问写在哪儿（2026-12-26 用户：「不弹窗，问的那句写在哪儿，回答就写在哪儿」）。提问窗只有一个、对话只有一段，这里只管画在哪：
// - 问书上的一处、那一页外面写得下：写在页边（margin/），问的那几行在书页上垫一层灰；收起来是一条旁注，正在写的回答不断；
// - 写不下（对照、窄窗口、「书本」）、问整本书、翻以前的对话：右边那一栏。
// 答完存好、又收起来的，就和以前问过的一样了（AskMargin.tsx），这里不再管它。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AskContext, AskTurnRecord } from "@retainpdf/ask";
import type { AskMarginPlace, AskProgress } from "@retainpdf/ask/window";
import type { AskConversationMessageRecord } from "@retainpdf/api/ai";

import type { ReaderAskAnchor } from "../contracts/ask.js";
import type { PageRect } from "../pdf/selection-bands.js";
import { roomInMargin, type MarginView } from "./margin-room.js";
import type { AskMark } from "./use-ask-marks.js";

export const LIVE_KEY = "ask:live";
/** 收起来、没在答，过这么久关掉和 agent 的会话。 */
const IDLE_MS = 3 * 60_000;
/** 排了这么久还没在页边画出来（书页没让出地方）：改放右边。 */
const PLACE_MS = 1200;

export type LiveAsk = {
  serial: number;
  anchor: ReaderAskAnchor;
  /** 问的是这一页上的哪几行。 */
  rects: readonly PageRect[];
  /** 接着问：以前在这一处问过的，写在前面。 */
  before: readonly AskMark[];
  /** 已经存进库里的（同一处的旁注先不另画）。 */
  stored: readonly string[];
  /** 问出去了没有；问了、还没存好。 */
  asked: boolean;
  unsaved: boolean;
};

type Conversation = {
  visible: boolean;
  view: { conversation: { kind?: string } | null };
  openMain: () => Promise<void>;
  close: () => void;
  setPending: (anchor: ReaderAskAnchor | null) => void;
};

const keyOf = (serial: number) => `margin:${serial}`;
const QUIET: AskProgress = { running: false, failed: false, question: "", draft: "" };

export function useAskPlace({ ask, view, open, setOpen, resetKey, activePanel }: {
  ask: Conversation;
  view: MarginView;
  /** 页边开着的是哪一条（annotations-state 的 margin）。 */
  open: string | null;
  setOpen: (key: string | null) => void;
  resetKey: string;
  activePanel: string | null;
}) {
  const [live, setLive] = useState<LiveAsk | null>(null);
  const [docked, setDocked] = useState(false);
  const [progress, setProgress] = useState<AskProgress>(QUIET);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const serial = useRef(0);
  /** 问过的几处：答得慢、已经在别处另问了，存好时还认得它问的是哪一行。 */
  const spots = useRef(new Map<string, ReaderAskAnchor>());
  const now = useRef({ ask, view, live, docked, progress, open, host });
  now.current = { ask, view, live, docked, progress, open, host };

  /** 写在页边：写不下返回 null（调用的地方改放右边）。回来的函数把问的地方收窄（先写上，再慢慢认是第几句）。 */
  const start = useCallback((anchor: ReaderAskAnchor, rects: readonly PageRect[], before: readonly AskMark[] = []): ((next: ReaderAskAnchor) => void) | null => {
    const { ask: conversation, view: at, docked: showing } = now.current;
    // 右边那一栏开着就在那里问；副对话里的也是。
    if (showing || conversation.view.conversation?.kind === "side" || !roomInMargin(at, anchor)) return null;
    const mine = ++serial.current;
    const point = rects[0] ? { x: rects[0].x, y: rects[0].y } : anchor.point;
    const place = (next: ReaderAskAnchor) => {
      const placed = { ...next, point };
      spots.current.set(keyOf(mine), placed);
      return placed;
    };
    setLive({ serial: mine, anchor: place(anchor), rects, before, stored: before.flatMap(({ messageId }) => messageId ?? []), asked: false, unsaved: false });
    conversation.setPending(null);
    setOpen(LIVE_KEY);
    void conversation.openMain();
    return (next) => setLive((current) => (current?.serial === mine ? { ...current, anchor: place(next) } : current));
  }, [setOpen]);

  /** 右边那一栏：问整本书、翻以前的对话、页边写不下。 */
  const openDock = useCallback(async () => {
    setDocked(true);
    await now.current.ask.openMain();
  }, []);
  /** 「展开到右边」：同一段对话画到右边，下一问照旧带着这一处。 */
  const expand = useCallback(() => {
    const { ask: conversation, live: current } = now.current;
    if (current) conversation.setPending(current.anchor);
    setLive((entry) => (entry?.unsaved ? entry : null));
    setOpen(null);
    setDocked(true);
  }, [setOpen]);
  /** 收起右边那一栏；正在答的不断，答完存好再说。 */
  const closeDock = useCallback(() => {
    setDocked(false);
    now.current.ask.setPending(null);
    if (!now.current.progress.running) now.current.ask.close();
  }, []);
  const collapse = useCallback(() => setOpen(null), [setOpen]);

  // 右边只停一个：Markdown 这些面板刚打开时让给它（只看刚打开的那一下）。
  const panelBefore = useRef(activePanel);
  useEffect(() => {
    const arrived = activePanel !== null && panelBefore.current === null;
    panelBefore.current = activePanel;
    if (arrived && now.current.docked) closeDock();
  }, [activePanel, closeDock]);

  // 换了书：眼前这一问是上一本的。
  useEffect(() => {
    setLive(null);
    spots.current.clear();
  }, [resetKey]);

  // 书页没让出地方（窗口正好在线上）：别让人对着一个号码等，改放右边。
  const opened = open === LIVE_KEY;
  useEffect(() => {
    if (!live?.serial) return undefined;
    const timer = setTimeout(() => {
      if (now.current.open === LIVE_KEY && !now.current.host && !now.current.docked) expand();
    }, PLACE_MS);
    return () => clearTimeout(timer);
  }, [live?.serial, expand]);

  // 收起来了、没在答：没问过的撤掉，问过、存好的交给「问过的」，没答成的也撤掉。写了一半没发的、没存上的留着。
  const { running, failed, draft } = progress;
  const settled = live !== null && (live.asked ? !live.unsaved || failed : !draft);
  useEffect(() => {
    if (settled && !opened && !running) setLive(null);
  }, [settled, opened, running]);
  // 什么都没开着：过一会儿关掉会话；马上再问别处时接着用，不用再等它连上。
  const idle = ask.visible && !docked && !live && !running;
  const { close } = ask;
  useEffect(() => {
    if (!idle) return undefined;
    const timer = setTimeout(close, IDLE_MS);
    return () => clearTimeout(timer);
  }, [idle, close]);
  useEffect(() => { if (!ask.visible) setProgress(QUIET); }, [ask.visible]);

  const mark = live ? keyOf(live.serial) : null;
  /** 这一问带着的出处用掉了 = 问出去了。 */
  const onAsked = useCallback((context: AskContext) => {
    setLive((current) => (current && context.key === keyOf(current.serial) ? { ...current, asked: true, unsaved: true } : current));
  }, []);
  /** 一轮存好了；返回它问的是哪一行（不是页边问的是 null）。 */
  const onStored = useCallback((records: readonly AskConversationMessageRecord[], turn: Pick<AskTurnRecord, "context"> | undefined): ReaderAskAnchor["point"] => {
    const key = turn?.context?.key;
    if (!key) return null;
    setLive((current) => (current && keyOf(current.serial) === key
      ? { ...current, unsaved: false, stored: [...current.stored, ...records.filter(({ role }) => role === "user").map(({ message_id }) => message_id)] }
      : current));
    return spots.current.get(key)?.point ?? null;
  }, []);

  /** 给提问窗的：null 是画在右边。 */
  const margin = useMemo<AskMarginPlace | null>(
    () => (docked ? null : { host, serial: serial.current, onExpand: expand }),
    [docked, host, expand, live?.serial], // eslint-disable-line react-hooks/exhaustive-deps
  );
  return {
    live, mark, margin, progress, setProgress, setHost, docked, opened: opened && !docked,
    start, openDock, expand, closeDock, collapse, onAsked, onStored,
  };
}

export type AskPlace = ReturnType<typeof useAskPlace>;
