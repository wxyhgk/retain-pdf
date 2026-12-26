// 一条笔记的旧正文（2026-12-26）：鼠标移上去、键盘走到时先问一声有没有，点「旧的」就地打开；开始写、正文换了就收起。
import { useEffect, useRef, useState } from "react";

import type { ReaderNote, ReaderNoteVersion } from "../../contracts/ask.js";
import { noteDate } from "../../shared/content/reader-ruler.js";
import type { NoteHistory } from "./use-reader-notes.js";

/** 鼠标只是路过的不问。 */
const HOVER_MS = 150;

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** 「今天 14:20」。 */
export function replacedAt(at: string, now = new Date()): string {
  const time = new Date(at);
  const day = noteDate(at, now);
  return day ? `${day} ${String(time.getHours()).padStart(2, "0")}:${String(time.getMinutes()).padStart(2, "0")}` : "";
}

export type NoteVersionsState = {
  open: boolean;
  /** 开、收；看不了时灰着，原因在这里。 */
  toggle: () => void;
  close: () => void;
  blocked: string;
  list: readonly ReaderNoteVersion[] | null;
  /** 看着哪一份，和它的正文（还没读来是空的）；没有就是看着现在的。 */
  picked: { id: string; body: string | null } | null;
  pick: (id: string | null) => void;
  restore: () => void;
  busy: boolean;
  error: string;
  /** 放在整条上：移上来、走到时先问一声。 */
  warm: { onPointerEnter: () => void; onPointerLeave: () => void; onFocus: () => void };
};

/** writing：正在写，不给看旧的。now：一出来就问（页边点开的那条、浮卡）。 */
export function useNoteVersions(note: ReaderNote | null, history: NoteHistory | null, { writing = false, now = false } = {}): NoteVersionsState | null {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<readonly ReaderNoteVersion[] | null>(null);
  const [picked, setPicked] = useState<NoteVersionsState["picked"]>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** 换了一条、换了正文，之前问的都不作数。 */
  const turn = useRef(0);
  const asked = useRef<Promise<readonly ReaderNoteVersion[]> | null>(null);
  const known = Boolean(note?.revision && history?.versions);
  const identity = `${note?.id ?? ""}:${note?.revision ?? ""}`;

  useEffect(() => {
    turn.current += 1;
    asked.current = null;
    setOpen(false);
    setList(null);
    setPicked(null);
    setBusy(false);
    setError("");
    return () => {
      turn.current += 1;
      clearTimeout(timer.current);
    };
  }, [identity]);
  useEffect(() => { if (writing) setOpen(false); }, [writing]);

  const ask = () => {
    if (!note || !known || asked.current) return asked.current;
    const mine = turn.current;
    const asking = history!.versions!(note);
    asked.current = asking;
    asking.then((found) => { if (mine === turn.current) setList(found); }, () => { if (mine === turn.current) asked.current = null; });
    return asking;
  };
  useEffect(() => { if (now) void ask()?.catch(() => {}); }, [now, identity]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!note || !history?.versions) return null;

  const pick = (id: string | null) => {
    setError("");
    setPicked(id ? { id, body: null } : null);
    if (!id) return;
    const mine = turn.current;
    history.version(note, id).then(
      (body) => { if (mine === turn.current) setPicked((current) => (current?.id === id ? { id, body } : current)); },
      (failure) => { if (mine === turn.current) setError(`这一份没读出来：${messageOf(failure)}`); },
    );
  };
  const toggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const mine = turn.current;
    setOpen(true);
    setError("");
    // 打开就看着最近换下的那一份。
    ask()?.then((found) => { if (mine === turn.current && found[0]) pick(found[0].id); }, (failure) => { if (mine === turn.current) setError(`旧的没读出来：${messageOf(failure)}`); });
  };
  const restore = () => {
    if (picked?.body == null || busy) return;
    const mine = turn.current;
    setBusy(true);
    setError("");
    // 存成了正文就换了，上面那段会收起来；和现在一样的没得换，自己收。
    history.restore(note, picked.body).then(
      () => { if (mine === turn.current) { setBusy(false); setOpen(false); } },
      (failure) => { if (mine === turn.current) { setBusy(false); setError(`没换成：${messageOf(failure)}`); } },
    );
  };
  return {
    open: open && !writing,
    toggle,
    close: () => setOpen(false),
    blocked: !known ? "后端版本太旧，看不了旧的" : list && !list.length ? "还没有旧的：改掉的字会留一份" : "",
    list, picked, pick, restore, busy, error,
    warm: {
      onPointerEnter: () => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => void ask()?.catch(() => {}), HOVER_MS);
      },
      onPointerLeave: () => clearTimeout(timer.current),
      onFocus: () => void ask()?.catch(() => {}),
    },
  };
}
