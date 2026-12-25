// 扩展登记的按钮，按 place 分几组：
// - 打开面板的（place 不写或 "side"）——提问，后面跟着扩展带的面板（Markdown、批注、白板）；
// - 在书页上动手的（"bottom"）——画笔（钢笔右下角一个当前笔色的小点）、截图；
// - 「对照」后面（"compare"）——对比版本，只画一个 ▾。
// 上下滚的书页在右下角（ReaderCorners）、手机在底下那条线上（ReaderLine）；「书本」开着时前两组分在右缘竖条（ReaderSideRail）、底栏右边（ReaderZoomHud）。
// 只用图标、一个尺寸（@retainpdf/icons），名字在 aria-label 和悬停里（2026-11-28 用户）。
// 带 popup 的点了弹出，点外面、Esc 收起。提问排第一（11-27 那 7 条意见里第 1 条是「入口太隐蔽」）。
//
// 以前（11-20）是右下角一颗黑色小球、（11-27）是底栏浮条里竖线后面一组，都浮在书页上。
// 2026-09 删过一个圆钮：两个启动器各管一半，开着面板时圆钮被 CSS 藏掉、里面的功能进不去。这里几组各管各的，面板开着时都在。
import { createContext, Fragment, useContext, useEffect, useRef, useState, type ReactElement } from "react";
import { BAR_ICON, CARET_ICON, CaretIcon } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import { BUILTIN_READER_EXTENSIONS } from "../../extensions/builtin.js";
import { useReaderContributions } from "../../extensions/registry.js";
import type { ReaderExtension, ReaderToolbarItem } from "../../extensions/types.js";
import type { ReaderAssistantPanel } from "./reader-assistant-types.js";
import { ReaderPanelToggles } from "./ReaderAssistantDock.js";
import { ReaderBarItem } from "./ReaderBarMore.js";
import { readerDockTabs } from "./reader-dock-tabs.js";

const FIRST = ["ask"];

function toolOrder(extensions: readonly ReaderExtension[]): readonly ReaderExtension[] {
  const rank = (extension: ReaderExtension) => {
    const at = FIRST.indexOf(extension.id);
    return at < 0 ? FIRST.length : at;
  };
  return [...extensions].sort((a, b) => rank(a) - rank(b));
}

export type ReaderBarPlace = "side" | "bottom" | "compare";

/** 栏上放不下时工具分两处（ReaderZoomHud、ReaderLine）：画笔留在栏上（"bar"），别的进「更多」（"more"，一行一个、写名字）。null：都在栏上。 */
export const ReaderBarPart = createContext<{ part: "bar" | "more"; close?: () => void } | null>(null);
const STAYS = ["ink"];

export function ReaderBarTools({
  place,
  active = null,
  extensions: registered = BUILTIN_READER_EXTENSIONS,
  without,
  only,
  off,
  corner = false,
}: {
  place: ReaderBarPlace;
  /** 开着哪个面板（右缘竖条的面板按钮按下）。 */
  active?: ReaderAssistantPanel | null;
  extensions?: readonly ReaderExtension[];
  /** 四个角（ReaderCorners）：只在那里单独摆出来的几颗（荧光笔、橡皮）也画。 */
  corner?: boolean;
  /** 这里不画的几颗（按钮的 key、面板的 id）：「书本」开着时画笔在中间那排，不放两份。 */
  without?: readonly string[];
  /** 只画这几颗，也不画面板按钮：手机底栏上单独那颗「提问」。 */
  only?: readonly string[];
  /** 变灰的几颗和原因。 */
  off?: Readonly<Record<string, string>>;
}): ReactElement | null {
  // 面板那一组提问排第一；书页工具照扩展登记的顺序（画笔、截图）。
  const extensions = place === "side" ? toolOrder(registered) : registered;
  // 开着哪颗按钮的弹出（扩展 id + 按钮 key）。
  const [menu, setMenu] = useState<string | null>(null);
  const contributions = useReaderContributions();
  const split = useContext(ReaderBarPart);
  const part = place === "compare" ? undefined : split?.part;
  const here = (key: string) => place !== "bottom" || !part || STAYS.includes(key) === (part === "bar");
  const itemsOf = (id: string): readonly ReaderToolbarItem[] =>
    (contributions.find((entry) => entry.id === id)?.contribution.toolbarItems ?? []).filter((item) => (item.place ?? "side") === place && (corner || !item.corner) && !without?.includes(item.key) && (!only || only.includes(item.key)) && here(item.key));
  const close = () => setMenu(null);
  const opened = (() => {
    if (!menu) return null;
    for (const { id } of extensions) {
      for (const item of itemsOf(id)) {
        if (`${id}:${item.key}` === menu && item.popup) return item.popup(close);
      }
    }
    return null;
  })();
  const root = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!menu) return undefined;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const groups = extensions.map((extension) => {
    const items = itemsOf(extension.id);
    const tabs = place === "side" && !only ? readerDockTabs([extension]).filter(({ id }) => !without?.includes(id)) : [];
    if (!items.length && !tabs.length) return null;
    return (
      <Fragment key={extension.id}>
        {items.map((item) => {
          const key = `${extension.id}:${item.key}`;
          const Icon = item.Icon;
          return (
            <span key={key} className="reader-bar-tool-group">
              <ReaderBarItem
                name={part === "more" ? item.label : undefined}
                note={off?.[item.key]?.split("：").pop()}
                className={place === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool"}
                aria-label={item.label}
                title={off?.[item.key] ?? (item.title || item.label)}
                disabled={Boolean(off?.[item.key])}
                aria-pressed={Boolean(item.pressed) || menu === key}
                aria-expanded={item.popup ? menu === key : undefined}
                data-bar-tool={item.key}
                onClick={() => {
                  if (item.popup) {
                    setMenu((current) => (current === key ? null : key));
                    return;
                  }
                  item.onClick?.();
                  close();
                  split?.close?.();
                }}
              >
                {place === "compare" ? <CaretIcon {...CARET_ICON} aria-hidden /> : (item.mark ?? <Icon {...BAR_ICON} aria-hidden />)}
              </ReaderBarItem>
            </span>
          );
        })}
        {tabs.length ? <ReaderPanelToggles active={active} tabs={tabs} close={part === "more" ? split?.close ?? (() => {}) : undefined} /> : null}
      </Fragment>
    );
  }).filter(Boolean);
  if (!groups.length) return null;

  return (
    <div className={`reader-bar-tools is-${place}`} ref={root} role="group" aria-label={only ? "提问" : place === "side" ? "面板" : place === "compare" ? "对比版本" : "书页工具"}>
      {groups}
      {opened ? <div className="reader-bar-tools-popup">{opened}</div> : null}
    </div>
  );
}
