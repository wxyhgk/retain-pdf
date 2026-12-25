// 翻译过程直播作为内置扩展（2026-11-30）：宿主给了过程推送（ReaderSessionDataPort.translationTrace）、书在翻译中才有。
// 原文栏每一页叠一层（TracePageLayer），书页区顶上一条工序条（TraceHud），底栏「过程」收起 / 打开。
import { useMemo, type ReactElement } from "react";
import { TraceIcon } from "@retainpdf/icons";

import { readerSessionDataPort } from "../external.js";
import { useReaderApi, useReaderContribution } from "../extensions/registry.js";
import type { ReaderContribution, ReaderExtension } from "../extensions/types.js";
import { TraceHud } from "./TraceHud.js";
import { TracePageLayer } from "./TracePageLayer.js";
import { useTranslationTrace } from "./use-translation-trace.js";

function TranslationTraceExtension(): ReactElement | null {
  const api = useReaderApi();
  const port = useMemo(() => {
    try {
      return readerSessionDataPort().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []);
  const trace = useTranslationTrace({ port, jobId: api.jobId, live: api.liveTranslating, resetKey: api.resetKey });
  const { store, started, shown, setShown, layout } = trace;
  const total = useMemo(() => [...layout.values()].reduce((sum, page) => sum + page.blocks.length, 0), [layout]);
  const contribution = useMemo<ReaderContribution>(() => (started ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: shown ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: TraceIcon,
      place: "bottom",
      pressed: shown,
      onClick: () => setShown((value) => !value),
    }],
    pageLayer: shown
      ? ({ page, width, pane, active }) => (pane === "source" && active
        ? <TracePageLayer store={store} layoutPage={layout.get(page - 1)} page={page} width={width} />
        : null)
      : undefined,
  } : {}), [started, shown, setShown, store, layout]);
  useReaderContribution(contribution);
  return started && shown ? <TraceHud trace={trace} shellEl={api.shellEl} total={total} /> : null;
}

export const readerTranslationTraceExtension: ReaderExtension = { id: "translation-trace", title: "翻译过程", Component: TranslationTraceExtension };
