// 选了字以后的浮条：复制 · 高亮 · 批注 · 提问，和点了高亮以后原地接着出的那一颗「重点」。放在哪由 ReaderSelectionLayer 算。
import { useEffect, useRef, useState, type ReactElement, type Ref } from "react";
import { AskIcon, CopyIcon, DoneIcon, ITEM_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import type { ReaderMenuItem } from "../../extensions/types.js";
import { IS_MAC, copyPicked } from "./selection-copy.js";

export type SelectionBarState = { /** 写在左边白边里的一列；不是就浮在选区上面。 */ aside: boolean; left: number; top: number; text: string; page: number; pane: "source" | "translated"; actions: ReaderMenuItem[] };

export type SelectionNext = Pick<SelectionBarState, "aside" | "left" | "top"> & { action: NonNullable<ReaderMenuItem["then"]> };
/** 那一颗留多久。 */
const NEXT_MS = 4000;

/** 点别处、滚动、过几秒都自己没。 */
export function SelectionNextBar({ next, onDone }: { next: SelectionNext; onDone: () => void }): ReactElement {
  const host = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const timer = setTimeout(onDone, NEXT_MS);
    const onPress = (event: PointerEvent) => { if (!host.current?.contains(event.target as Node)) onDone(); };
    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("scroll", onDone, { capture: true, passive: true });
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("scroll", onDone, { capture: true });
    };
  }, [next, onDone]);
  const { icon: Icon, label, onSelect } = next.action;
  return (
    <div ref={host} className="reader-selection-bar" data-aside={next.aside ? "true" : undefined} role="toolbar" aria-label="刚高亮的" style={{ left: next.left, top: next.top }}>
      <Button className="reader-selection-action" onClick={() => { onDone(); onSelect(); }}>
        <Icon {...ITEM_ICON} aria-hidden />
        <span>{label}</span>
      </Button>
    </div>
  );
}

export function ReaderSelectionBar({ bar, onDone, ref }: {
  bar: SelectionBarState;
  onDone: (action: ReaderMenuItem) => void;
  ref: Ref<HTMLDivElement>;
}): ReactElement {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1200);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <div
      ref={ref}
      className="reader-selection-bar"
      data-aside={bar.aside ? "true" : undefined}
      role="toolbar"
      aria-label="选中的字"
      style={{ left: bar.left, top: bar.top }}
      // 点浮条上的按钮不让书页上的选区没了。
      onPointerDown={(event) => event.preventDefault()}
    >
      <Button
        className="reader-selection-action"
        title={IS_MAC ? "复制（⌘C）" : "复制（Ctrl+C）"}
        onClick={() => {
          void copyPicked(bar).then((ok) => setCopied(ok));
        }}
      >
        {copied ? <DoneIcon {...ITEM_ICON} aria-hidden /> : <CopyIcon {...ITEM_ICON} aria-hidden />}
        <span>{copied ? "已复制" : "复制"}</span>
      </Button>
      {bar.actions.map((action) => {
        const Icon = action.icon ?? AskIcon;
        return (
          <Button
            key={action.key}
            className="reader-selection-action"
            title={action.disabled || (action.hint ? `${action.label}（${action.hint}）` : action.label)}
            disabled={Boolean(action.disabled)}
            onClick={() => {
              onDone(action);
              action.onSelect();
            }}
          >
            <Icon {...ITEM_ICON} aria-hidden />
            <span>{action.inSelectionBar}</span>
          </Button>
        );
      })}
    </div>
  );
}
