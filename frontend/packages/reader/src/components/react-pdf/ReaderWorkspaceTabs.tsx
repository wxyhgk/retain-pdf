import { Fragment, useRef, type ReactElement, type ReactNode } from "react";
import { Button } from "@retainpdf/ui";
import { ArrowDownIcon, BAR_ICON, CompareIcon, FinishedIcon, LiveIcon, SourceIcon, StudyIcon, TranslatedIcon } from "@retainpdf/icons";
import type { LiveTranslationState } from "../../shared/data/live-translation-state.js";
import type { StudyToggle } from "../../study/use-study-version.js";
import { useReaderContext } from "./reader-context.js";
import { useTopBarReveal } from "./use-topbar-reveal.js";

export type ReaderWorkspaceView = "reading" | "compare" | "markdown" | "ai";
export type ReaderWorkspaceMode = "source" | "compare" | "translated";

// 只画图标，名字在悬停和读屏里（2026-11-28 用户：先试过只写字，又要回图标、去掉字；顶栏、底栏都只用图标，见 @retainpdf/icons）。
const WORKSPACES = [
  { id: "source", label: "原文", Icon: SourceIcon },
  { id: "compare", label: "对照", Icon: CompareIcon },
  { id: "translated", label: "译文", Icon: TranslatedIcon },
] as const;

export type ReaderWorkspaceTabsProps = {
  mode: ReaderWorkspaceMode;
  documentReady: boolean;
  /**
   * 「无可并排的最终译文」(sourceOnly || !translatedUrl)。
   * 与 FAB 的 sourceOnly（无 job）语义不同：禁对照/译文页签看这个。
   */
  sourceViewOnly?: boolean;
  onModeChange: (mode: ReaderWorkspaceMode) => void;
  liveTranslation?: {
    visible: boolean;
    state: LiveTranslationState;
    onToggle: () => void;
    /** 最近译好的那一页（1 起）和跳过去的办法；已经在那一页、或没有时不显示按钮。 */
    latestPage?: number | null;
    currentPage?: number;
    onJumpToLatest?: () => void;
  } | null;
  /** 这次看着它翻完了：顶栏左边换成「翻译完成 · 看对照」。 */
  completion?: { onOpenCompare: () => void } | null;
  /** 左上角的胶囊：返回（2026-11-28 起顶栏不再占一行，浮在书页区上面：左上一颗胶囊、正上方页签）。 */
  start?: ReactNode;
  /** 「对照」后面紧跟的东西（对比版本的 ▾，ReaderBarTools place="compare"；只有一份译文时没有）。 */
  compareExtra?: ReactNode;
  /** 有译文的书，「译文」后面多一个「学习版」；没生成过的点一下就生成（study/use-study-version）。 */
  study?: StudyToggle | null;
};

export function liveTranslationStatusCopy(state: LiveTranslationState): string {
  if (state.connection === "live") {
    // 版面里有几页就是一共几页（OCR 做完才有版面）。
    const total = state.layoutByPage.size;
    return total > 0
      ? `已译 ${state.pagesByPage.size} / ${total} 页`
      : `已译 ${state.pagesByPage.size} 页`;
  }
  if (state.connection === "reconnecting") return "实时译文 · 重连中";
  if (state.connection === "unavailable") return "实时译文 · 不可用";
  if (state.connection === "terminal") {
    if (state.jobStatus === "failed") return "实时译文 · 已暂停";
    if (state.jobStatus === "cancelled" || state.jobStatus === "canceled") return "实时译文 · 已取消";
    if (state.jobStatus === "succeeded") return "实时译文 · 已完成";
    return "实时译文 · 已结束";
  }
  return state.error || "实时译文 · 连接中";
}

export function isReaderWorkspaceDisabled(input: {
  id: ReaderWorkspaceMode;
  documentReady: boolean;
  /** 「无可并排的最终译文」；有 live 译文时对照仍可开 */
  sourceViewOnly: boolean;
  liveTranslationAvailable: boolean;
}): boolean {
  if (input.id === "translated") return input.sourceViewOnly;
  if (input.id === "compare") {
    return !input.documentReady || (input.sourceViewOnly && !input.liveTranslationAvailable);
  }
  return false;
}

export type ReaderView = {
  key: ReaderWorkspaceMode | "study";
  label: string;
  Icon: typeof SourceIcon;
  active: boolean;
  disabled: boolean;
  /** 悬停的说明：不能用时是原因。 */
  title: string;
  pick: () => void;
};

/** 「学习版」悬停的说明。 */
function studyTitle({ state, busy, error }: StudyToggle): string {
  if (error) return error;
  if (busy) return "正在换过去…";
  if (state === "making") return "学习版正在生成";
  if (state === "none") return "学习版：把译文里的一部分词换回英文，点词看意思。点一下生成，不用 AI、不花钱";
  return "学习版：译文里夹着英文词，点词看意思";
}

/** 看哪一份：原文、对照、译文，有译文的书后面还有「学习版」。 */
export function readerViews({ mode, documentReady, sourceViewOnly = false, liveTranslation = null, onModeChange, study = null }: Pick<ReaderWorkspaceTabsProps, "mode" | "documentReady" | "sourceViewOnly" | "liveTranslation" | "onModeChange" | "study">): ReaderView[] {
  const reading = Boolean(study?.on) && mode === "translated";
  const views: ReaderView[] = WORKSPACES.map(({ id, label, Icon }) => {
    const disabled = isReaderWorkspaceDisabled({ id, documentReady, sourceViewOnly, liveTranslationAvailable: Boolean(liveTranslation) });
    return {
      key: id,
      label,
      Icon,
      active: mode === id && !(id === "translated" && reading),
      disabled,
      title: disabled ? `${label} 需要文档任务` : label,
      pick: () => {
        if (id === "translated") study?.choose(false);
        onModeChange(id);
      },
    };
  });
  if (study) {
    views.push({
      key: "study",
      label: "学习版",
      Icon: StudyIcon,
      active: reading,
      disabled: study.busy,
      title: studyTitle(study),
      pick: () => {
        study.choose(true);
        onModeChange("translated");
      },
    });
  }
  return views;
}

/** 学习版做到哪了：正在生成、没做成（点了再做）、做好了没换过去（点了去读）。 */
function StudyStrip({ study, onRead }: { study: StudyToggle; onRead: () => void }): ReactElement | null {
  const { state, error } = study;
  if (state === "making") {
    return (
      <span className="reader-live-translation-toggle is-connecting" role="status">
        <StudyIcon {...BAR_ICON} aria-hidden />
        <span className="reader-live-translation-toggle-label">正在生成学习版…</span>
      </span>
    );
  }
  if (state !== "failed" && state !== "fresh") return null;
  return (
    <Button className="reader-live-translation-toggle" title={state === "failed" ? "再生成一次" : "换到学习版，停在这一页"} onClick={onRead}>
      <StudyIcon {...BAR_ICON} aria-hidden />
      <span className="reader-live-translation-toggle-label">{state === "failed" ? `${error.replace(/[。.]$/, "")} · 再试一次` : "学习版做好了 · 去读"}</span>
    </Button>
  );
}

/** 翻译的进度（点它开关叠层）和跳到最新；翻完后换成「翻译完成 · 看对照」；然后是学习版做到哪了。挂在页签右边。 */
export function ReaderLiveStrip({ liveTranslation = null, completion = null, study = null, onModeChange }: Pick<ReaderWorkspaceTabsProps, "liveTranslation" | "completion" | "study" | "onModeChange">): ReactElement | null {
  if (liveTranslation) {
    const liveCopy = liveTranslationStatusCopy(liveTranslation.state);
    return (
      <div className="reader-live-strip">
        <button
          type="button"
          className={`reader-live-translation-toggle is-${liveTranslation.state.connection}${liveTranslation.visible ? " is-active" : ""}`}
          aria-pressed={liveTranslation.visible}
          aria-label={liveTranslation.visible ? "隐藏实时译文" : "显示实时译文"}
          title={liveTranslation.state.error
            || `${liveCopy}，${liveTranslation.visible ? "点一下看原文" : "点一下叠上译文"}`}
          onClick={liveTranslation.onToggle}
        >
          <LiveIcon {...BAR_ICON} aria-hidden />
          <span className="reader-live-translation-toggle-label">{liveCopy}</span>
        </button>
        {liveTranslation.latestPage
          && liveTranslation.onJumpToLatest
          && liveTranslation.latestPage !== liveTranslation.currentPage ? (
            <Button
              className="reader-live-translation-toggle reader-live-jump"
              aria-label={`跳到最新译好的第 ${liveTranslation.latestPage} 页`}
              title={`跳到最新译好的第 ${liveTranslation.latestPage} 页`}
              onClick={liveTranslation.onJumpToLatest}
            >
              <ArrowDownIcon {...BAR_ICON} aria-hidden />
              <span className="reader-live-translation-toggle-label">跳到最新</span>
            </Button>
          ) : null}
      </div>
    );
  }
  if (study && ["making", "failed", "fresh"].includes(study.state)) {
    return (
      <div className="reader-live-strip" data-quiet={study.state === "making" ? undefined : "true"}>
        <StudyStrip study={study} onRead={() => { study.choose(true); onModeChange("translated"); }} />
      </div>
    );
  }
  if (!completion) return null;
  return (
    <div className="reader-live-strip">
      <Button
        className="reader-live-translation-toggle is-done"
        title="翻译完成，左右对照看最终译文"
        onClick={completion.onOpenCompare}
      >
        <FinishedIcon {...BAR_ICON} aria-hidden />
        <span className="reader-live-translation-toggle-label">翻译完成 · 看对照</span>
      </Button>
    </div>
  );
}

export function ReaderWorkspaceTabs(props: ReaderWorkspaceTabsProps): ReactElement {
  const ctx = useReaderContext();
  const {
    mode,
    liveTranslation = null,
    completion = null,
  } = props;
  const sourceViewOnly = props.sourceViewOnly ?? ctx?.sourceViewOnly ?? false;
  const bar = useRef<HTMLElement | null>(null);
  const shown = useTopBarReveal(bar, `${mode} ${props.study?.state ?? ""}`);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    <header className="reader-workspace-bar" ref={bar} data-revealed={shown ? "true" : "false"}>
      {/* 装饰位钩子：顶栏两端（装饰包 ornaments.reader-bar-left / reader-bar-right），绝对定位，不占位 */}
      <span className="theme-ornament" data-ornament="reader-bar-left" aria-hidden="true" />
      <span className="theme-ornament" data-ornament="reader-bar-right" aria-hidden="true" />
      {props.start ? <div className="reader-workspace-start">{props.start}</div> : null}
      {/* 进度那一组挂在页签右边（相对这一层定位），页签照旧居中（左右两段同宽的网格）。 */}
      <div className="reader-workspace-center">
        <div className="reader-workspace-tabs" role="tablist" aria-label="阅读工作区">
          {readerViews({ ...props, sourceViewOnly }).map(({ key, label, Icon, active, disabled, title, pick }) => (
            <Fragment key={key}>
              <button
                type="button"
                className={`reader-workspace-tab${active ? " is-active" : ""}`}
                role="tab"
                aria-selected={active}
                aria-label={label}
                title={title}
                disabled={disabled}
                onClick={pick}
              >
                <Icon {...BAR_ICON} aria-hidden />
              </button>
              {key === "compare" ? props.compareExtra : null}
            </Fragment>
          ))}
        </div>
        <ReaderLiveStrip liveTranslation={liveTranslation} completion={completion} study={props.study} onModeChange={props.onModeChange} />
      </div>
      {/* 右段空着（提问和「⋯」是右上角单独一颗胶囊，读的时候不藏），只为让页签居中。 */}
      <span className="reader-workspace-end" aria-hidden="true" />
    </header>
  );
}
