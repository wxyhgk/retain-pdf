// 这本书记过的那一份单子（2026-12-26，docs/ops/planning/reader-redesign/20261226-记过的只有一份单子.md）：
// 划过的、写过的、问过的、做过的题。尺子、笔记面板、⌘F 都从这里拿，说的数对得上；号码和页边写的是同一个。
import { useCallback, useMemo } from "react";

import { noteTitle } from "../ask/notes/use-reader-notes.js";
import { useReaderApi, useReaderContributions } from "../extensions/registry.js";
import type { ReaderMarginEntry } from "../extensions/types.js";
import { marginEntries, marginNumbers } from "../margin/margin-order.js";
import { rulerEntries, type RulerAsked, type RulerEntry } from "../shared/content/reader-ruler.js";
import { useReaderAnnotations } from "./annotations-state.js";
import { useAnnotationJump } from "./use-annotation-jump.js";

const asked = (entry: ReaderMarginEntry): entry is ReaderMarginEntry & RulerAsked => (entry.kind === "ask" || entry.kind === "quiz") && !entry.fresh;

export type NoteList = {
  entries: readonly RulerEntry[];
  /** 页边的那几条（问过的、做过的题展开以后的样子在这里）。 */
  margin: ReadonlyMap<string, ReaderMarginEntry>;
  /** 每条在页边是几号；只涂了黄的没有。 */
  numbers: ReadonlyMap<string, number>;
};

export function useNoteList(): NoteList {
  const { visibleMode, notesPin } = useReaderApi();
  const { annotations } = useReaderAnnotations();
  const contributions = useReaderContributions();
  // 对照时两栏各编各的号；钉在右边时都写在一起，一起编。
  const single = visibleMode !== "compare" || Boolean(notesPin?.on);
  return useMemo(() => {
    const margin = marginEntries(contributions);
    return {
      entries: rulerEntries(annotations, margin.filter(asked), (body) => noteTitle(body, 80)),
      margin: new Map(margin.map((entry) => [entry.key, entry])),
      numbers: marginNumbers(margin, single),
    };
  }, [annotations, contributions, single]);
}

/** 点了单子里、尺子上的一条：翻到那一处，那一条打开着。 */
export function useOpenNote(): (entry: RulerEntry) => void {
  const { point, margin } = useReaderAnnotations();
  const jump = useAnnotationJump();
  const { setOpen } = margin;
  return useCallback((entry) => {
    jump(entry.page, entry.pane, entry.kind === "ask" ? "提问" : entry.kind === "quiz" ? "复习" : "批注");
    point(entry.key, "list");
    if (!entry.annotation) setOpen(entry.key);
  }, [jump, point, setOpen]);
}
