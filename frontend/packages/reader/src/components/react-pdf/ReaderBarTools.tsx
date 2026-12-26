// 书页区右上角、底栏右边的工具（2026-11-28 起三行壳层：顶栏、底栏都是全宽实占位的栏）。按钮来自贡献表，按 place 分：
// - 书页区右上角（place 不写或 "side"，ReaderCornerMenu）：打开面板的——提问和笔记在外面，别的面板（Markdown、白板）在「⋯」里。
//   2026-12-26 以前是右缘一条竖着的图标条，右缘让给了全书的尺子（ruler/）；
// - 底栏右边（"bottom"）：在书页上动手的——画笔 ▾（钢笔右下角一个当前笔色的小点，▾ 弹出笔型、颜色、撤销）、截图；
// 两条栏只用图标、一个尺寸（@retainpdf/icons），名字在 aria-label 和悬停里（2026-11-28 用户）。
// - 「对照」后面（"compare"）：换对照看法的——对比版本，只画一个 ▾（2026-11-28 从顶栏右边挪过来，那里只留提问 / Markdown）。
// 带 popup 的点了弹出（右上角的在「⋯」里就地展开、对照后面往下弹、底栏往上弹），点外面、Esc 收起。提问排第一（11-27 那 7 条意见里第 1 条是「入口太隐蔽」）。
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

const FIRST = ["ask", "annotations"];

function toolOrder(extensions: readonly ReaderExtension[]): readonly ReaderExtension[] {
  const rank = (extension: ReaderExtension) => {
    const at = FIRST.indexOf(extension.id);
    return at < 0 ? FIRST.length : at;
  };
  return [...extensions].sort((a, b) => rank(a) - rank(b));
}

export type ReaderBarPlace = "side" | "bottom" | "compare";

/** 工具分两处画：留在栏上的（"bar"：底栏的画笔、右上角的提问和笔记），别的进「更多」（"more"，一行一个、写名字）。
 * "list"：全在一张单子里（右上角收成小把手时）。
 * 底栏放不下时（ReaderZoomHud）、右上角（ReaderCornerMenu）用。null：都在栏上。 */
export const ReaderBarPart = createContext<{ part: "bar" | "more" | "list"; close?: () => void } | null>(null);
const STAYS = ["ink", "ask"];

export function ReaderBarTools({
  place,
  active = null,
  extensions: registered = BUILTIN_READER_EXTENSIONS,
  without,
  only,
  off,
}: {
  place: ReaderBarPlace;
  /** 开着哪个面板（它的按钮按下）。 */
  active?: ReaderAssistantPanel | null;
  extensions?: readonly ReaderExtension[];
  /** 这里不画的几颗（按钮的 key）：「书本」开着时画笔在中间那排，不放两份。 */
  without?: readonly string[];
  /** 只画这几颗，也不画面板按钮：手机底栏上单独那颗「提问」。 */
  only?: readonly string[];
  /** 变灰的几颗和原因。 */
  off?: Readonly<Record<string, string>>;
}): ReactElement | null {
  // 右上角：提问排第一，笔记第二；底栏照扩展登记的顺序（画笔 ▾、截图）。
  const extensions = place === "side" ? toolOrder(registered) : registered;
  // 开着哪颗按钮的弹出（扩展 id + 按钮 key + popup / dropdown）。
  const [menu, setMenu] = useState<string | null>(null);
  const contributions = useReaderContributions();
  const split = useContext(ReaderBarPart);
  const part = place === "compare" ? undefined : split?.part;
  const here = (key: string) => !part || part === "list" || Boolean(only) || STAYS.includes(key) === (part === "bar");
  const itemsOf = (id: string): readonly ReaderToolbarItem[] =>
    (contributions.find((entry) => entry.id === id)?.contribution.toolbarItems ?? []).filter((item) => (item.place ?? "side") === place && !without?.includes(item.key) && (!only || only.includes(item.key)) && here(item.key));
  const close = () => setMenu(null);
  const opened = (() => {
    if (!menu) return null;
    for (const { id } of extensions) {
      for (const item of itemsOf(id)) {
        if (`${id}:${item.key}:popup` === menu && item.popup) return item.popup(close);
        if (`${id}:${item.key}:dropdown` === menu && item.dropdown) return item.dropdown(close);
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
    const tabs = place === "side" && !only ? readerDockTabs([extension]).filter(({ outside }) => !part || part === "list" || outside === (part === "bar")) : [];
    if (!items.length && !tabs.length) return null;
    return (
      <Fragment key={extension.id}>
        {items.map((item) => {
          const key = `${extension.id}:${item.key}`;
          const Icon = item.Icon;
          return (
            <span key={key} className="reader-bar-tool-group" data-has-dropdown={item.dropdown ? "true" : undefined}>
              <ReaderBarItem
                name={part && part !== "bar" ? item.label : undefined}
                note={off?.[item.key]?.split("：").pop()}
                className={place === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool"}
                aria-label={item.label}
                title={off?.[item.key] ?? (item.title || item.label)}
                disabled={Boolean(off?.[item.key])}
                aria-pressed={Boolean(item.pressed) || menu === `${key}:popup`}
                aria-expanded={item.popup ? menu === `${key}:popup` : undefined}
                data-bar-tool={item.key}
                onClick={() => {
                  if (item.popup) {
                    setMenu((current) => (current === `${key}:popup` ? null : `${key}:popup`));
                    return;
                  }
                  item.onClick?.();
                  close();
                  split?.close?.();
                }}
              >
                {place === "compare" ? <CaretIcon {...CARET_ICON} aria-hidden /> : (item.mark ?? <Icon {...BAR_ICON} aria-hidden />)}
              </ReaderBarItem>
              {item.dropdown ? (
                <Button
                  className="reader-bar-tool-caret"
                  aria-label={`${item.label}：选项`}
                  title={`${item.label}的选项`}
                  aria-expanded={menu === `${key}:dropdown`}
                  data-bar-tool-caret={item.key}
                  onClick={() => setMenu((current) => (current === `${key}:dropdown` ? null : `${key}:dropdown`))}
                >
                  <CaretIcon {...CARET_ICON} aria-hidden />
                </Button>
              ) : null}
            </span>
          );
        })}
        {tabs.length ? <ReaderPanelToggles active={active} tabs={tabs} named={Boolean(part) && part !== "bar"} /> : null}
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
