// 考考我和复习作为内置扩展（2026-12-25）。规则（出题、检查、判分、排期、认习题、存）在 @retainpdf/quiz，这里只把它接到阅读页上：
// - 选字浮条、右键菜单里的「考考我」：考选着的那几块，没选字考右键点到的那一块；同一块出过题就先看出过的，不重复花钱；
// - 书页旁边的题卡（quiz/QuizCard）、出处标黄、做过的题写在页边（quiz/QuizMargin）；
// - 批注面板最上面的复习（quiz/QuizReview，画进批注面板留的那块地方），不另开入口。
// 打开书时只读一次题库；题卡、复习、出题、排期（ts-fsrs）都是用到才加载。
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { createPortal } from "react-dom";
import { buildMaterial, createIndexedDbStore, type Material } from "@retainpdf/quiz";
import { QuizIcon } from "@retainpdf/icons";

import { ANNOTATIONS_PANEL_ID, useReaderAnnotations } from "../../annotations/annotations-state.js";
import { nearestRegion } from "../../ask/anchor.js";
import { readPageSelection } from "../../components/react-pdf/ReaderSelectionLayer.js";
import { readerSessionDataPort } from "../../external.js";
import { READER_PAGE_ATTR } from "../../pdf/reader-dom-contract.js";
import { pageBoxOf, selectionPageRects } from "../../pdf/selection-bands.js";
import { blocksUnder, materialBlocks, quizDots, spotOf, type QuizDot } from "../../quiz/quiz-blocks.js";
import type { QuizSession } from "../../quiz/QuizCard.js";
import { quizMargin } from "../../quiz/QuizMargin.js";
import { QuizMarks } from "../../quiz/QuizMarks.js";
import { useQuizBook } from "../../quiz/use-quiz-book.js";
import { useDueToday } from "../../quiz/use-due-today.js";
import { useQuizSource } from "../../quiz/use-quiz-source.js";
import { useReaderApi, useReaderContribution } from "../registry.js";
import type { ReaderContribution, ReaderExtension, ReaderMenuContext, ReaderMenuItem } from "../types.js";

const QuizCard = lazy(() => import("../../quiz/QuizCard.js"));
const QuizReview = lazy(() => import("../../quiz/QuizReview.js"));

/** 窄屏面板铺满书页：开始复习就收起，不然看不到书（和 assistant-dock.css 的断点一致）。 */
const COVERS_PAGE = "(max-width: 899px)";

function hostPorts() {
  try {
    const port = readerSessionDataPort();
    return { ask: port.ask ?? null, learning: port.learning === undefined ? createIndexedDbStore() : port.learning };
  } catch {
    return { ask: null, learning: null };
  }
}

function QuizExtension(): ReactElement | null {
  const api = useReaderApi();
  const { documentId, resetKey, regions, metadata, visibleMode, closePanel } = api;
  const { offerUndo, top, margin, view, toggleView } = useReaderAnnotations();
  const ports = useMemo(hostPorts, []);
  const book = useQuizBook(ports.learning, documentId, offerUndo);
  const source = useQuizSource(api);
  const [session, setSession] = useState<QuizSession | null>(null);
  const serial = useRef(0);
  useEffect(() => setSession(null), [resetKey]);
  const open = useCallback((next: Omit<QuizSession, "serial">) => {
    serial.current += 1;
    setSession({ ...next, serial: serial.current });
  }, []);
  const close = useCallback(() => setSession(null), []);

  /** 右键、选字那一下考的是哪几块；没有是 null。 */
  const materialAt = useCallback((context: ReaderMenuContext): Material | null => {
    const picked = readPageSelection();
    const pages = picked ? selectionPageRects() : [];
    const slot = context.target.closest(`[${READER_PAGE_ATTR}]`);
    const box = slot && pageBoxOf(slot);
    const pane = picked?.pane ?? (box?.pane === "translated" ? "translated" : "source");
    let focus = picked ? blocksUnder(regions, metadata, pages) : [];
    if (!focus.length && box) {
      const near = nearestRegion(regions, metadata, pane, box.page, { x: (context.clientX - box.left) / box.width, y: (context.clientY - box.top) / box.height });
      focus = near ? [near.itemId] : [];
    }
    return buildMaterial(materialBlocks(regions, pane), focus, { pane, selection: picked?.text });
  }, [regions, metadata]);

  const { questions, records, status } = book;
  const hasLearning = Boolean(ports.learning);
  const menuItems = useCallback((context: ReaderMenuContext): ReaderMenuItem[] => {
    // 点在书页外面（两页之间、桌面上）：没有东西可考，和「在这里提问」一样不出。
    if (!hasLearning || !context.target.closest(`[${READER_PAGE_ATTR}]`)) return [];
    const material = regions.length ? materialAt(context) : null;
    const focus = new Set(material?.focus);
    const old = questions.filter((question) => question.focus.some((ref) => focus.has(ref)));
    // 还不会的、没做过的排前面。
    const ids = [...old.filter(({ id }) => records.get(id)?.last !== "right"), ...old.filter(({ id }) => records.get(id)?.last === "right")].map(({ id }) => id);
    const why = !documentId ? "这本书不在书库里，题没有地方存"
      : !regions.length ? "这本书没有识别出段落，出不了题"
        : !material ? "这里没有认出来的字，出不了题"
          : status === "loading" ? "题库还没读好，等一下"
            : !ids.length && !ports.ask ? "这里没有接上 AI，出不了题" : "";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: QuizIcon,
      disabled: why || undefined,
      onSelect: () => {
        if (!material) return;
        const first = material.blocks.find((block) => block.ref === material.focus[0]);
        globalThis.getSelection?.()?.removeAllRanges();
        open({ kind: "ask", ids, material, spot: first ? spotOf({ ref: first.ref, page: first.page, quote: "", pane: material.pane }, { regions, metadata, visibleMode }) : null });
      },
    }];
  }, [hasLearning, documentId, regions, metadata, visibleMode, materialAt, questions, records, status, ports, open]);

  const dots = useMemo(() => quizDots(questions, (id) => {
    const record = records.get(id);
    return record ? record.last === "right" : null;
  }, { regions, metadata, visibleMode }), [questions, records, regions, metadata, visibleMode]);
  const openDot = useCallback((dot: QuizDot) => open({ kind: "review", ids: dot.ids, material: null, spot: null }), [open]);
  const entries = useMemo(() => quizMargin({ dots, questions, open: margin.open, setOpen: margin.setOpen, onOpen: openDot }), [dots, questions, margin, openDot]);
  const { marks } = source;
  const start = useCallback((ids: readonly string[]) => {
    if (globalThis.matchMedia?.(COVERS_PAGE).matches) closePanel();
    open({ kind: "review", ids, material: null, spot: null });
  }, [open, closePanel]);
  const due = useDueToday(questions, book.attempts);
  const showing = api.activePanel === ANNOTATIONS_PANEL_ID && view === "quiz";
  const contribution = useMemo<ReaderContribution>(() => ({
    menuItems,
    margin: entries,
    ...(hasLearning && documentId ? {
      toolbarItems: [
        { key: "quiz", label: "考题", title: "考题：这本书上出过的题、书里的习题", Icon: QuizIcon, place: "corner" as const, count: questions.length, pressed: showing, onClick: () => toggleView("quiz") },
        ...(due.length ? [{ key: "review", label: "今天复习", title: `今天该复习的 ${due.length} 题，现在就做`, Icon: QuizIcon, place: "corner" as const, count: due.length, onClick: () => start(due) }] : []),
      ],
    } : {}),
    ...(marks.length ? {
      pageLayer: ({ page, pane, width, height, active }) => (active
        ? <QuizMarks marks={marks.filter((mark) => mark.page === page && mark.pane === pane)} width={width} height={height} />
        : null),
    } : {}),
    ...(marks.length ? {
      book: { paint: (page, pane) => marks.filter((mark) => mark.page === page && mark.pane === pane).map(({ rects }, index) => ({ kind: "highlight" as const, id: `quiz-${index}`, rects })) },
    } : {}),
  }), [menuItems, marks, entries, hasLearning, documentId, questions.length, showing, toggleView, due, start]);
  useReaderContribution(contribution);

  return (
    <Suspense fallback={null}>
      {session ? <QuizCard key={session.serial} session={session} book={book} port={ports.ask} source={source} onClose={close} /> : null}
      {top.host && hasLearning && documentId ? createPortal(<QuizReview book={book} onStart={start} onTaken={top.setTaken} />, top.host) : null}
    </Suspense>
  );
}

export const readerQuizExtension: ReaderExtension = { id: "quiz", title: "考考我", Component: QuizExtension };
