// 翻译过程直播的工序条（2026-11-30）：书页区顶上居中一条，写现在在干什么、进度、学到几个词、改了几处、拿不准几处；
// 服务商给思考文字时下面一行淡字只留最新一句；翻完了能回放（1× / 4×）。
import { useEffect, useLayoutEffect, useState, type ReactElement } from "react";
import { createPortal } from "react-dom";
import { Button } from "@retainpdf/ui";
import { CloseIcon, ITEM_ICON, PlayIcon, SMALL_ICON } from "@retainpdf/icons";

import { useTraceState, type TranslationTrace } from "./use-translation-trace.js";

/** 让开顶栏那一行；书页区窄时「已译 n / m 页」那组折到第二行（chrome.css 的 @container reader-stage 720px），要多让一行。 */
const HUD_OFFSET = 58;
const HUD_OFFSET_WRAPPED = 96;
const WRAP_WIDTH = 720;

type Anchor = { top: number; left: number; maxWidth: number };

/** 跟着书页区的顶边、水平居中（书页区挪了、窗口变了都跟着），不宽过书页区。 */
function useAnchor(shellEl: HTMLElement | null): Anchor | null {
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  useLayoutEffect(() => {
    if (!shellEl) return;
    const measure = () => {
      const rect = shellEl.getBoundingClientRect();
      const offset = rect.width <= WRAP_WIDTH ? HUD_OFFSET_WRAPPED : HUD_OFFSET;
      setAnchor({ top: rect.top + offset, left: rect.left + rect.width / 2, maxWidth: Math.min(720, rect.width - 24) });
    };
    measure();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(shellEl);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [shellEl]);
  return anchor;
}

export function TraceHud({ trace, shellEl, total }: { trace: TranslationTrace; shellEl: HTMLElement | null; total: number }): ReactElement | null {
  const state = useTraceState(trace.store);
  const anchor = useAnchor(shellEl);
  const [bump, setBump] = useState(0);
  useEffect(() => { if (state.counts.terms) setBump((value) => value + 1); }, [state.counts.terms]);
  if (!anchor || typeof document === "undefined") return null;
  let settled = 0;
  for (const page of Object.values(state.pages)) {
    for (const item of Object.values(page.items)) if (item.status === "done" || item.status === "skipped" || item.status === "kept") settled += 1;
  }
  const percent = total ? Math.min(100, Math.round((settled / total) * 100)) : 0;
  const { terms, edits, doubts, retries } = state.counts;
  return createPortal(
    <div
      className="reader-trace-hud reader-floating-surface"
      role="status"
      aria-label="翻译过程"
      data-finished={state.finished ? "true" : undefined}
      style={anchor}
    >
      <div className="reader-trace-hud-row">
        <span className="reader-trace-pulse" aria-hidden />
        <span className="reader-trace-stage" key={state.stage}>{state.stage || "准备中"}</span>
        <span className="reader-trace-meter" aria-label={`落定 ${settled} / ${total} 段`} title={`落定 ${settled} / ${total} 段`}>
          <span style={{ width: `${percent}%` }} />
        </span>
        <span className="reader-trace-count" data-kind="term" key={`terms-${bump}`} title="学到的术语">术语 {terms}</span>
        <span className="reader-trace-count" data-kind="edit" title="审校改了几处">改 {edits}</span>
        {doubts ? <span className="reader-trace-count" data-kind="doubt" title="拿不准的段">拿不准 {doubts}</span> : null}
        {retries ? <span className="reader-trace-count" data-kind="retry" title="重交了几次">重交 {retries}</span> : null}
        {state.finished && !trace.replaying && trace.store.recorded().length ? (
          <>
            <Button size="sm" variant="ghost" className="reader-trace-replay" onClick={() => trace.replay(1)} title="照原来的节奏再放一遍"><PlayIcon {...SMALL_ICON} aria-hidden />回放</Button>
            <Button size="sm" variant="ghost" className="reader-trace-replay" onClick={() => trace.replay(4)} title="4 倍速回放">4×</Button>
          </>
        ) : null}
        <Button className="reader-trace-icon" aria-label="收起翻译过程" title="收起（底栏「过程」再打开）" onClick={() => trace.setShown(false)}><CloseIcon {...ITEM_ICON} aria-hidden /></Button>
      </div>
      {state.thinking ? <div className="reader-trace-thinking" key={state.thinking}>{state.thinking}</div> : null}
    </div>,
    document.body,
  );
}
