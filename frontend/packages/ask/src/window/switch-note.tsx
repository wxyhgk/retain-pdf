// 换了 agent（会开新会话）浮在输入框上方的一句「换成 X，前面聊的会带过去」，2.6 秒后淡掉（2026-11-29：以前换完什么都不说，
// 用户怕前面聊的丢了）。样式在 styles/ask/composer.css 的 .ask-switch-note。
import { useCallback, useEffect, useState, type ReactElement } from "react";

export function useSwitchNote(): { note: { name: string; serial: number } | null; show: (name: string) => void } {
  const [note, setNote] = useState<{ name: string; serial: number } | null>(null);
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), 2600);
    return () => clearTimeout(timer);
  }, [note]);
  const show = useCallback((name: string) => setNote((old) => ({ name, serial: (old?.serial || 0) + 1 })), []);
  return { note, show };
}

export function SwitchNote({ note, carried }: { note: { name: string; serial: number } | null; carried: boolean }): ReactElement | null {
  if (!note) return null;
  return (
    <p key={note.serial} className="ask-switch-note" role="status">
      换成 {note.name}{carried ? "，前面聊的会带过去" : ""}
    </p>
  );
}
