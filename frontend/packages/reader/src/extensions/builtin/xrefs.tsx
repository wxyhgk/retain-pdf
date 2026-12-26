// 书里的引用（「图 2.1」「式 (3.21)」）作为内置扩展（2026-11-27）：文字层里标出来（textMarks），悬停一会儿浮出预览，点了跳过去；
// 事件由 hooks/use-reader-xrefs 在书页外壳上接。跳走以后怎么回来归阅读页的足迹（Alt+←、尺子上空心的记号），这里不另记。
import { useCallback, useMemo, type ReactElement } from "react";

import { ReaderXrefPreview } from "../../components/react-pdf/ReaderXrefPreview.js";
import { useReaderXrefs } from "../../hooks/use-reader-xrefs.js";
import type { ReaderPaneId } from "../../pdf/reader-dom-contract.js";
import { buildXrefIndex, xrefTextMarks, type XrefTarget } from "../../shared/content/reader-xrefs.js";
import { useReaderApi, useReaderContribution } from "../registry.js";
import type { ReaderContribution, ReaderExtension } from "../types.js";

const SHORTCUTS = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }] as const;

function XrefsExtension(): ReactElement | null {
  const api = useReaderApi();
  const index = useMemo(() => buildXrefIndex(api.regions), [api.regions]);
  const { jumpToBlock } = api;
  const follow = useCallback((target: XrefTarget, pane: ReaderPaneId) => jumpToBlock(target.itemId, pane, "引用"), [jumpToBlock]);
  const preview = useReaderXrefs({ shellEl: api.shellEl, index, primaryPane: api.primaryPane, follow });
  const contribution = useMemo<ReaderContribution>(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: index.size ? (text) => xrefTextMarks(text, index) : undefined,
    shortcuts: SHORTCUTS,
  }), [index]);
  useReaderContribution(contribution);
  return preview ? (
    <ReaderXrefPreview preview={preview} regions={api.regions} metadata={api.metadata} documents={api.pdfDocuments} translatedLayout={api.translatedPane.layout} />
  ) : null;
}

export const readerXrefsExtension: ReaderExtension = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: XrefsExtension };
