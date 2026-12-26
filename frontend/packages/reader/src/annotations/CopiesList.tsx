// 笔记面板里的「复制过」（2026-12-26，以前在尺子的「找笔记」里）：最近从书上复制的几段，点了翻过去，后面能再复制一次。只存在本机，不算记过的。
import { useEffect, useState, type ReactElement } from "react";
import { CopyIcon, DoneIcon, ITEM_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import { RulerRow } from "../ruler/RulerRow.js";
import type { ReaderCopy } from "../shared/state/reader-copies.js";
import { copyText } from "./copy-text.js";

function CopyAgain({ text }: { text: string }): ReactElement {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return undefined;
    const timer = setTimeout(() => setDone(false), 1200);
    return () => clearTimeout(timer);
  }, [done]);
  return (
    <Button className="reader-ruler-copy" aria-label={done ? "已复制" : "再复制一次"} title={done ? "已复制" : "再复制一次"} onClick={() => void copyText(text).then(setDone)}>
      {done ? <DoneIcon {...ITEM_ICON} aria-hidden /> : <CopyIcon {...ITEM_ICON} aria-hidden />}
    </Button>
  );
}

export function findCopies(copies: readonly ReaderCopy[], query: string): ReaderCopy[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return copies.filter(({ text }) => words.every((word) => text.toLowerCase().includes(word)));
}

export function CopiesList({ copies, onOpen }: { copies: readonly ReaderCopy[]; onOpen: (copy: ReaderCopy) => void }): ReactElement {
  return (
    <div className="reader-annotation-copies">
      {copies.map((copy) => (
        <RulerRow key={`${copy.page}:${copy.text}`} title={copy.text.replace(/\s+/g, " ")} page={copy.page} onOpen={() => onOpen(copy)}><CopyAgain text={copy.text} /></RulerRow>
      ))}
    </div>
  );
}
