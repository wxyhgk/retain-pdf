// 「书本」从贡献表里拿它要的：笔（ink 扩展）、荧光笔划高亮（highlights 扩展）、每页画在纸上的。
import { useMemo } from "react";

import { useReaderContributions } from "../extensions/registry.js";
import type { ReaderBookMarker, ReaderBookNotes, ReaderBookPaint } from "../extensions/types.js";
import type { ReaderInk } from "../hooks/use-reader-ink.js";

export type BookTools = {
  ink: ReaderInk | null;
  marker: ReaderBookMarker | null;
  notes: ReaderBookNotes | null;
  words: (page: number, pane: "source" | "translated") => RegExp | null;
  paint: (page: number, pane: "source" | "translated") => ReaderBookPaint[];
};

export function useBookTools(): BookTools {
  const contributions = useReaderContributions();
  return useMemo(() => {
    const books = contributions.flatMap(({ contribution }) => contribution.book ?? []);
    return {
      ink: books.find((book) => book.ink)?.ink ?? null,
      marker: books.find((book) => book.marker)?.marker ?? null,
      notes: books.find((book) => book.notes)?.notes ?? null,
      words: books.find((book) => book.words)?.words ?? (() => null),
      paint: (page, pane) => books.flatMap((book) => [...(book.paint?.(page, pane) ?? [])]),
    };
  }, [contributions]);
}
