// 全书的尺子作为内置扩展（2026-12-26）：画在书页区右边，数据来自批注状态和页边「问过的」（ruler/ReaderRuler.tsx）。
// 有标成重点的，尺子旁边要写名字，页边的旁注给它让一条。
import { useMemo, type ReactElement } from "react";

import { useReaderAnnotations } from "../../annotations/annotations-state.js";
import { ReaderRuler } from "../../ruler/ReaderRuler.js";
import { useReaderContribution } from "../registry.js";
import type { ReaderContribution, ReaderExtension } from "../types.js";

function RulerExtension(): ReactElement {
  const rulerNames = useReaderAnnotations().annotations.some(({ important }) => important);
  useReaderContribution(useMemo<ReaderContribution>(() => ({ rulerNames }), [rulerNames]));
  return <ReaderRuler />;
}

export const readerRulerExtension: ReaderExtension = { id: "ruler", title: "全书的尺子", Component: RulerExtension };
