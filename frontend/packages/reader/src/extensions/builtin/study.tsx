// 学习版里点词看意思，作为内置扩展（2026-12-25）：译文里换进来的英文词底下一道点线，点了在旁边写出原来的中文。
// 点一次、见过一次都记给后端（study/study-outbox）。不是学习版（块上没有 study_words）时什么都不登记。换译文 / 学习版的页签在 study/use-study-version。
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from "react";

import { pagePointOf, pageSurfaceOf } from "../../pdf/page-surface.js";
import { wordInText } from "../../pdf/word-in-text.js";
import { READER_PAGE_ATTR, READER_PANE_ATTR } from "../../pdf/reader-dom-contract.js";
import { queueStudyWords } from "../../study/study-outbox.js";
import {
  buildStudyIndex, studyPattern, studyPlaceAt, studySentence, studyTextMarks, STUDY_WORD_ATTR, STUDY_WORD_CLASS, type StudyPlace,
} from "../../study/study-words.js";
import { studyPort, useStudySightings } from "../../study/use-study-sightings.js";
import { useReaderApi, useReaderContribution } from "../registry.js";
import type { ReaderContribution, ReaderExtension } from "../types.js";

const GAP = 6;
const EDGE = 8;
type Anchor = Pick<DOMRect, "left" | "right" | "top" | "bottom">;
type Shown = { place: StudyPlace; anchor: Anchor };

/** 写在词的上面、对着正中；上面放不下就放下面。 */
export function placeMeaning(anchor: Anchor, size: { width: number; height: number }, viewport: { width: number }): { left: number; top: number } {
  const above = anchor.top - GAP - size.height;
  return {
    left: Math.max(EDGE, Math.min((anchor.left + anchor.right - size.width) / 2, viewport.width - size.width - EDGE)),
    top: above >= EDGE ? above : anchor.bottom + GAP,
  };
}

function StudyMeaning({ place: { word }, anchor }: Shown): ReactElement {
  const card = useRef<HTMLDivElement | null>(null);
  const [at, setAt] = useState({ left: anchor.left, top: anchor.bottom + GAP });
  useLayoutEffect(() => {
    const element = card.current;
    if (element) setAt(placeMeaning(anchor, { width: element.offsetWidth, height: element.offsetHeight }, { width: window.innerWidth }));
  }, [anchor, word]);
  return (
    <div ref={card} className="reader-study-meaning" role="status" style={at}>
      <strong>{word.zh}</strong>
      {word.lemma.toLowerCase() === word.word.toLowerCase() ? null : <span lang="en">{word.lemma}</span>}
    </div>
  );
}

function StudyExtension(): ReactElement | null {
  const { regions, metadata, shellEl, documentId, versionId, visibleMode, currentPage, resetKey } = useReaderApi();
  const index = useMemo(() => buildStudyIndex(regions), [regions]);
  const patterns = useMemo(() => new Map([...index].map(([page, places]) => [page, studyPattern(places)])), [index]);
  const sendSoon = useStudySightings({ documentId, index, reading: visibleMode !== "source", currentPage });
  const [shown, setShown] = useState<Shown | null>(null);
  useEffect(() => setShown(null), [resetKey, index]);

  useEffect(() => {
    if (!shellEl || !index.size) return undefined;
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const surface = pageSurfaceOf(target);
      const at = pagePointOf(event);
      const slot = at.target?.closest(`[${READER_PAGE_ATTR}]`);
      const page = Number(slot?.getAttribute(READER_PAGE_ATTR));
      const pattern = patterns.get(page);
      const mark = surface ? null : target?.closest(`.${STUDY_WORD_CLASS}`);
      const word = mark ? { text: mark.getAttribute(STUDY_WORD_ATTR) || "", rect: mark.getBoundingClientRect() }
        : surface && slot?.getAttribute(READER_PANE_ATTR) === "translated" && pattern ? wordInText(slot, pattern, at.clientX, at.clientY) : null;
      const box = slot?.getBoundingClientRect();
      if (!word || !box?.width || !box.height || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || `${window.getSelection?.() || ""}`.trim()) {
        setShown(null);
        return;
      }
      const place = studyPlaceAt(index.get(page) ?? [], metadata, word.text, { x: (at.clientX - box.left) / box.width, y: (at.clientY - box.top) / box.height });
      if (!place) return;
      setShown({ place, anchor: surface?.project(word.rect) ?? word.rect });
      if (!documentId || !studyPort()) return;
      const { word: { lemma, word: written, zh, kind }, region } = place;
      queueStudyWords(documentId, {
        clicks: [{
          click_id: `c_${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`, translation_version_id: versionId, lemma, word: written, zh, kind,
          page, block_id: region.itemId, sentence: studySentence(place), clicked_at: Date.now(),
        }],
      });
      sendSoon();
    };
    const hide = () => setShown(null);
    // 「书本」画在书页区里、不在滚动的那块里：听整个书页区的点击。
    const stage = shellEl.closest(".reader-stage") ?? shellEl;
    stage.addEventListener("click", onClick as EventListener);
    shellEl.addEventListener("scroll", hide, { passive: true });
    stage.addEventListener("wheel", hide, { passive: true });
    // 按哪个键都收：Esc 是收，方向键是翻页。
    document.addEventListener("keydown", hide);
    return () => {
      stage.removeEventListener("click", onClick as EventListener);
      shellEl.removeEventListener("scroll", hide);
      stage.removeEventListener("wheel", hide);
      document.removeEventListener("keydown", hide);
    };
  }, [shellEl, index, patterns, metadata, documentId, versionId, sendSoon]);

  const contribution = useMemo<ReaderContribution>(() => ({
    textMarks: index.size ? (text, { page, pane }) => {
      const pattern = pane === "translated" ? patterns.get(page) : null;
      return pattern ? studyTextMarks(text, pattern) : [];
    } : undefined,
    book: index.size ? { words: (page, pane) => (pane === "translated" ? patterns.get(page) ?? null : null) } : undefined,
  }), [index, patterns]);
  useReaderContribution(contribution);
  return shown ? <StudyMeaning {...shown} /> : null;
}

export const readerStudyExtension: ReaderExtension = { id: "study", title: "学习版（点词看意思）", Component: StudyExtension };
