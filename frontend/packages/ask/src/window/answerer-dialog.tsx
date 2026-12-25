/**
 * 输入框那一行的两颗按钮各自的弹窗（2026-11-29 用户：下拉「非常乱，应该做成弹窗的形式，然后用滑动的窗口」；
 * 又说 agent 和模型「得分成两栏」、思考强度也单独一栏——输入框底下是「+、图片、ACP、模型、思考」）。
 *
 * 都是从按钮正上方长出来的弹窗（SlideDialog），能两页左右滑：左上角「返回」或 Esc 滑回第一页；第一页上 Esc 关弹窗。
 * - ACP 按钮（AgentDialog）：按钮只有图标；第一页能用的 agent（点了就换），「更多 agent」一行滑进去看没装的、点了给安装命令。
 * - 模型按钮（ModelDialog）：一页模型列表（多了有搜索），选了就关。
 * 思考强度又单独一颗按钮（thinking-dial.tsx，2026-11-29 用户：「思考强度也单独搞一栏」）。
 */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { BotIcon, CARET_ICON, CaretIcon, CloseIcon, DoneIcon, ITEM_ICON, NextIcon, PrevIcon } from "@retainpdf/icons";
import { Button, Input } from "@retainpdf/ui";

import type { AskConfigOption } from "../contract.js";
import { AgentIcon, BrandIcon, brandFor } from "./BrandIcon.js";
import { AgentRow, MissingAgents, RecommendedInstall, shortAgentName, splitAgents, type AskAgentsState } from "./agent-row.js";

type Pager = { go: (sub: boolean) => void; close: () => void };

/** 输入框那一行的按钮：图标、名字（ACP 按钮没有）、下拉箭头。 */
type TriggerProps = { kind: "agent" | "model"; icon?: ReactNode; label: string; title: string };

/** 两页左右滑的弹窗壳：第一页 main，第二页 sub（滑回第一页时第二页不清，免得滑的过程中先变空）。
 * 从按钮正上方长出来（Radix Popover，和思考按钮的竖滑块一样），不居中、不加遮罩：提问窗贴在右边时视线不用跳到屏幕中间，
 * 左边书页也不变暗（2026-11-29 改，以前是居中的 Dialog）。 */
function SlideDialog({ trigger, title, subTitle, main, footer, sub, startOnSub = false, onClosed }: {
  trigger: TriggerProps;
  title: string;
  subTitle: ReactNode;
  main: (pager: Pager) => ReactNode;
  footer?: (pager: Pager) => ReactNode;
  sub: ReactNode;
  /** 没有第一页（只有思考强度）：打开就是第二页，也不画「返回」。 */
  startOnSub?: boolean;
  onClosed?: () => void;
}): ReactElement {
  const [open, setOpen] = useState(false);
  // 没有第一页时一直在第二页（agent 给不给模型会变，不能只在开始时定）。
  const [wantSub, setOnSub] = useState(false);
  const onSub = startOnSub || wantSub;
  const titleId = useId();
  const mainRef = useRef<HTMLElement | null>(null);
  const subRef = useRef<HTMLElement | null>(null);
  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setOnSub(false);
      onClosed?.();
    }
  };
  const pager: Pager = { go: (next) => setOnSub(next), close: () => onOpenChange(false) };
  // 弹窗高度跟着现在这一页（内容多高就多高，最高见 CSS 的 --ask-answerer-max），换页时高度带动画伸缩。
  const [height, setHeight] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const page = onSub ? subRef.current : mainRef.current;
    if (!page) return;
    setHeight(page.offsetHeight);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setHeight(page.offsetHeight));
    observer.observe(page);
    return () => observer.disconnect();
  }, [open, onSub]);
  // 滑过去以后把焦点放到那一页（返回按钮 / 选中的那一行），键盘用户不会停在看不见的那页上。
  useEffect(() => {
    if (!open) return;
    const target = onSub
      ? subRef.current?.querySelector<HTMLElement>(".ask-answerer-back, button")
      : mainRef.current?.querySelector<HTMLElement>("[aria-checked='true'], [aria-selected='true'], button");
    target?.focus({ preventScroll: true });
  }, [onSub, open]);
  const close = (
    <PopoverPrimitive.Close asChild>
      <Button className="ask-icon ask-answerer-close" aria-label="关掉"><CloseIcon {...ITEM_ICON} aria-hidden /></Button>
    </PopoverPrimitive.Close>
  );
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <PopoverPrimitive.Trigger asChild>
        <Button className="ask-config-trigger" data-kind={trigger.kind} aria-label={trigger.title} title={trigger.title}>
          {trigger.icon ? <span className="ask-config-icon">{trigger.icon}</span> : null}
          {trigger.label ? <span className="ask-config-label">{trigger.label}</span> : null}
          <CaretIcon {...CARET_ICON} className="ask-config-chevron" aria-hidden />
        </Button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          className="ask-answerer-dialog"
          style={height ? ({ "--ask-answerer-h": `${height}px` } as CSSProperties) : undefined}
          side="top"
          align="start"
          sideOffset={8}
          collisionPadding={8}
          aria-labelledby={titleId}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => {
            if (!onSub || startOnSub) return;
            event.preventDefault();
            setOnSub(false);
          }}
        >
          <div className="ask-answerer-track" data-page={onSub ? "sub" : "main"}>
            <section ref={mainRef} className="ask-answerer-page" aria-hidden={onSub || undefined} inert={onSub || undefined}>
              <header className="ask-answerer-head">
                <h2 id={startOnSub ? undefined : titleId} className="ask-answerer-heading">{title}</h2>
                {close}
              </header>
              <div className="ask-answerer-scroll">{startOnSub ? null : main(pager)}</div>
              {startOnSub || !footer ? null : footer(pager)}
            </section>
            <section ref={subRef} className="ask-answerer-page" aria-hidden={!onSub || undefined} inert={!onSub || undefined}>
              <header className="ask-answerer-head">
                {startOnSub ? null : (
                  <Button className="ask-answerer-back" onClick={() => setOnSub(false)}>
                    <PrevIcon {...ITEM_ICON} aria-hidden />
                    <span>返回</span>
                  </Button>
                )}
                <span id={startOnSub ? titleId : undefined} className="ask-answerer-heading ask-answerer-subheading">{subTitle}</span>
                {close}
              </header>
              <div className="ask-answerer-scroll">{sub}</div>
            </section>
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

/** ACP 按钮：现在是哪个 agent；点开换 agent、看没装的。能用的不止一个、或者有没装的才画。 */
export function AgentDialog({ who }: { who: AskAgentsState }): ReactElement | null {
  const { ready, missing } = splitAgents(who.agents);
  const agent = who.agents.find((entry) => entry.id === who.agentId);
  if (who.agents.length < 2) return null;
  const name = agent ? shortAgentName(agent.name) : "选 agent";
  return (
    <SlideDialog
      // 只有图标，名字在悬停里（2026-11-29 用户：「减少文字」）。
      trigger={{ kind: "agent", icon: agent ? <AgentIcon id={agent.id} name={agent.name} size={15} /> : <BotIcon {...ITEM_ICON} aria-hidden />, label: agent ? "" : name, title: `ACP agent：${agent?.name || "没选"}` }}
      title="ACP agent"
      subTitle="更多 agent"
      main={({ go, close }) => (
        <>
          {ready.length ? (
            <AgentRow agents={ready} agentId={who.agentId} onAgent={(id) => { who.onAgent(id); close(); }} />
          ) : null}
          <RecommendedInstall agents={missing} install={who.install} installingId={who.installingId} />
          {missing.length ? (
            <Button className="ask-answerer-item ask-answerer-more" onClick={() => go(true)}>
              <span className="ask-answerer-item-name">更多 agent</span>
              <small>{missing.length} 个要先装</small>
              <NextIcon {...ITEM_ICON} aria-hidden />
            </Button>
          ) : null}
        </>
      )}
      sub={<MissingAgents agents={missing} install={who.install} installingId={who.installingId} />}
    />
  );
}

/** 模型多（8 个以上）时第一页有搜索框：名字、值、组名里有就留下。 */
export function filterModels(model: AskConfigOption, query: string): AskConfigOption["options"] {
  const words = query.trim().toLowerCase();
  if (!words) return model.options;
  return model.options.filter((choice) => `${choice.name} ${choice.value} ${choice.group || ""}`.toLowerCase().includes(words));
}

export type ModelDialogProps = {
  trigger: Omit<TriggerProps, "kind">;
  model: AskConfigOption | null;
  setModel: (value: string) => void;
};

/** 模型按钮：现在的模型；点开选模型，选了就关（思考强度是旁边单独的按钮，thinking-dial.tsx）。agent 不给模型时不画。 */
export function ModelDialog({ trigger, model, setModel }: ModelDialogProps): ReactElement | null {
  const [query, setQuery] = useState("");
  const models = useMemo(() => (model ? filterModels(model, query) : []), [model, query]);
  if (!model) return null;
  return (
    <SlideDialog
      trigger={{ kind: "model", ...trigger }}
      title="模型"
      subTitle=""
      onClosed={() => setQuery("")}
      main={({ close }) => (
        <>
          {model.options.length > 8 ? (
            <Input
              className="ask-answerer-search"
              size="sm"
              type="search"
              placeholder="找模型…"
              aria-label="找模型"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          ) : null}
          <div className="ask-answerer-list" role="listbox" aria-label="模型">
            {models.map((choice) => {
              const selected = choice.value === `${model.currentValue}`;
              return (
                <Button
                  key={choice.value}
                  role="option"
                  aria-selected={selected}
                  className="ask-answerer-item ask-answerer-model"
                  title={choice.description || choice.name}
                  onClick={() => {
                    if (!selected) setModel(choice.value);
                    close();
                  }}
                >
                  <BrandIcon brand={brandFor(choice.value, choice.name, choice.group)} size={16} title={choice.group || choice.name} />
                  <span className="ask-answerer-item-text">
                    <span className="ask-answerer-item-name">{choice.name}</span>
                    {choice.group ? <small>{choice.group}</small> : null}
                  </span>
                  {selected ? <DoneIcon {...ITEM_ICON} className="ask-answerer-check" aria-hidden /> : null}
                </Button>
              );
            })}
            {!models.length ? <p className="ask-answerer-empty">没有叫这个的模型</p> : null}
          </div>
        </>
      )}
      sub={null}
    />
  );
}
