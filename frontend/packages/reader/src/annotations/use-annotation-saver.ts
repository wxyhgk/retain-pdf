// 存批注的字（2026-12-24）。编辑框只管往草稿里写、说一声「存」；存哪条笔记、排队、没存成留着，都在这里，
// 所以编辑框卸掉（关面板、换一条写、换书）不影响正在存的和没存成的。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ReaderNote, ReaderNoteAnchor } from "../contracts/ask.js";
import type { ReaderLoadState } from "../hooks/use-reader-highlights.js";
import { noteAnchorOfHighlight, type ReaderAnnotation } from "../shared/content/reader-annotations.js";
import { annotationDrafts, type AnnotationDrafts } from "./annotation-drafts.js";

export type AnnotationSaver = {
  drafts: AnnotationDrafts;
  /** 没存成的原因，按条；有原因的那条一直开着编辑框。 */
  failures: Readonly<Record<string, string>>;
  /** 和别处写的合并过几次；编辑框拿它作 key，合并后重新读字。 */
  merges: Readonly<Record<string, number>>;
  /** 把这一条的草稿存掉；没有草稿就什么都不做。没存成会抛错，草稿留着。 */
  flush: (entry: ReaderAnnotation) => Promise<void>;
  /** 要删这一条了：不再收新的存，等正在存的存完，返回它现在的笔记。 */
  close: (entry: ReaderAnnotation) => Promise<ReaderNote | null>;
  /** 删成了就清掉草稿；没删成接着能存。 */
  closed: (key: string, deleted: boolean) => void;
};

const same = (a: string, b: string) => a.trim() === b.trim();

export function useAnnotationSaver({ documentId, canWrite, annotations, notesLoad, highlightsReady, create, updateBody, removeNote }: {
  documentId: string;
  canWrite: boolean;
  annotations: readonly ReaderAnnotation[];
  notesLoad: ReaderLoadState;
  highlightsReady: boolean;
  create: (anchor: ReaderNoteAnchor, body: string) => Promise<ReaderNote>;
  updateBody: (note: ReaderNote, body: string, base: string) => Promise<ReaderNote | null>;
  removeNote: (note: ReaderNote) => Promise<void>;
}): AnnotationSaver {
  const [failures, setFailures] = useState<Record<string, string>>({});
  const [merges, setMerges] = useState<Record<string, number>>({});
  const drafts = annotationDrafts(documentId);
  const listed = useRef({ documentId, annotations, notesLoad });
  listed.current = { documentId, annotations, notesLoad };
  /** 正在存的，一条一个队。 */
  const queues = useRef(new Map<string, Promise<unknown>>());
  /** 排着队的时候，上一次存完的笔记（列表要等重画才更新）。 */
  const latest = useRef(new Map<string, ReaderNote | null>());
  /** 这次打开时自己交上去的字：笔记和它一样就不是别处改的。 */
  const mine = useRef(new Map<string, string>());
  const gone = useRef(new Set<string>());

  const flush = useCallback((entry: ReaderAnnotation): Promise<void> => {
    const { key } = entry;
    const noteNow = () => (latest.current.has(key) ? latest.current.get(key)! : (listed.current.annotations.find((item) => item.key === key) ?? entry).note);
    const save = async () => {
      const draft = drafts.get(key);
      if (!draft || gone.current.has(key)) return;
      const note = noteNow();
      const now = note?.body ?? "";
      const typed = draft.text.trim();
      // 动笔时的正文。上一次存完、列表还没重画就又写了的，底稿记的是更早的那份：以自己存过的为准。
      const own = mine.current.get(key);
      const base = own !== undefined && same(now, own) ? now : draft.base;
      const elsewhere = !same(now, base);
      let body = now;
      if (!same(typed, base)) {
        if (note && typed) {
          const saved = await updateBody(note, typed, base);
          latest.current.set(key, saved);
          body = saved?.body ?? typed;
        } else if (note) {
          // 单独的笔记清空了不算删（要删点删除），高亮上的批注清空就是不要批注了；别处刚改过的不删。
          if (entry.highlight && !elsewhere) {
            await removeNote(note);
            latest.current.set(key, null);
          }
        } else if (typed && entry.highlight) {
          // 笔记没读出来就不知道这条原来有没有批注，先不建，读出来自己接着存。
          // （换书收尾时读的是新书的，不作数。）
          const { status } = listed.current.notesLoad;
          if (listed.current.documentId === documentId && status !== "ready") throw new Error(status === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          latest.current.set(key, await create(noteAnchorOfHighlight(entry.highlight), typed));
          body = typed;
        }
        mine.current.set(key, typed);
      }
      // 存的当口又写了几个字：那份草稿留着，它是接着刚交上去的那份写的，和别处合过的下次存时再合进来。
      const later = drafts.get(key);
      if (later && later.text !== draft.text) {
        drafts.set(key, { text: later.text, base: typed });
        return;
      }
      drafts.set(key, null);
      // 存成的和写的不一样（合进了别处的）：编辑框重新读。
      if (!same(body, typed) && (typed || elsewhere)) setMerges((current) => ({ ...current, [key]: (current[key] ?? 0) + 1 }));
    };
    const run = (queues.current.get(key) ?? Promise.resolve()).catch(() => {}).then(save).then(
      () => setFailures((current) => {
        if (!(key in current)) return current;
        const { [key]: _done, ...rest } = current;
        return rest;
      }),
      (error: unknown) => {
        setFailures((current) => ({ ...current, [key]: error instanceof Error ? error.message : String(error) }));
        throw error;
      },
    );
    queues.current.set(key, run);
    const settle = () => {
      if (queues.current.get(key) !== run) return;
      queues.current.delete(key);
      latest.current.delete(key);
    };
    void run.then(settle, settle);
    return run;
  }, [documentId, drafts, create, updateBody, removeNote]);

  const close = useCallback(async (entry: ReaderAnnotation) => {
    gone.current.add(entry.key);
    const running = queues.current.get(entry.key);
    if (!running) return entry.note;
    let note = entry.note;
    await running.catch(() => {}).then(() => { if (latest.current.has(entry.key)) note = latest.current.get(entry.key)!; });
    return note;
  }, []);
  const closed = useCallback((key: string, deleted: boolean) => {
    if (!deleted) {
      gone.current.delete(key);
      return;
    }
    drafts.set(key, null);
    setFailures(({ [key]: _gone, ...rest }) => rest);
  }, [drafts]);

  // 上次没来得及存的，等高亮、笔记都读出来接着存；没读出来时写的也走这里。
  const ready = canWrite && highlightsReady && notesLoad.status === "ready";
  useEffect(() => {
    if (!ready) return;
    for (const key of drafts.keys()) {
      const entry = listed.current.annotations.find((item) => item.key === key);
      if (entry) void flush(entry).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, drafts]);

  return useMemo(() => ({ drafts, failures, merges, flush, close, closed }), [drafts, failures, merges, flush, close, closed]);
}
