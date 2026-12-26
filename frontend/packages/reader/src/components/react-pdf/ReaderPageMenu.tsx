// 右键书页弹出的菜单（钉在鼠标位置，贴边时往里收）：最上面一行是鼠标底下那一段的（改、复制、放大），中间是扩展登记的菜单项（提问的「在这里提问 / 问这段」），
// 下面是扩展登记的几块（画笔的笔和颜色那一排）。2026-11-27 从画笔里拆出来（以前叫 ReaderInkMenu，画笔那一排写死在里面），
// class 名照旧是 reader-ink-menu*（样式在 ink.css，没改名免得样式和测试一起动）。
// 右键：书页区里出这个菜单；按住 Shift 再右键、输入框里、书页外照旧是浏览器自己的菜单；没有扩展往菜单里放东西也是浏览器的。
import { Fragment, useEffect, useLayoutEffect, useRef, type ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import type { ReaderMenuSection } from "../../extensions/registry.js";
import type { ReaderMenuItem } from "../../extensions/types.js";
import { pagePointOf, pageSurfaceOf } from "../../pdf/page-surface.js";
import { READER_PAGE_ATTR, READER_SCROLL_SHELL_CLASS } from "../../pdf/reader-dom-contract.js";

export type ReaderPageMenuState = { x: number; y: number; page: number } | null;

function isTyping(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}

/** 这次右键要不要接（书页区里、没按 Shift、不在输入框里），接的话菜单钉在哪、是第几页（认不出是 0）。 */
export function pageMenuFromContextMenu(event: { shiftKey: boolean; target: EventTarget | null; clientX: number; clientY: number }): ReaderPageMenuState {
  if (event.shiftKey || isTyping(event.target)) return null;
  const target = event.target instanceof Element ? event.target : null;
  if (!target?.closest(`.${READER_SCROLL_SHELL_CLASS}`) && !pageSurfaceOf(target)) return null;
  const page = Number(pagePointOf(event).target?.closest(`[${READER_PAGE_ATTR}]`)?.getAttribute(READER_PAGE_ATTR)) || 0;
  return { x: event.clientX, y: event.clientY, page };
}

const NONE: readonly ReaderMenuItem[] = [];

export function ReaderPageMenu({
  menu,
  onClose,
  blockActions = NONE,
  actions,
  sections,
}: {
  menu: ReaderPageMenuState;
  onClose: () => void;
  /** 鼠标底下这一段的（block-menu-items.ts），单独一行排在最上面。 */
  blockActions?: readonly ReaderMenuItem[];
  actions: readonly ReaderMenuItem[];
  sections: readonly ReaderMenuSection[];
}): ReactElement | null {
  const root = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!menu) return undefined;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // 只收菜单，右边开着的面板不跟着关（它在 window 上听）。
      event.stopPropagation();
      onClose();
    };
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu, onClose]);
  // 选着字时菜单项多，那一行比下面的笔宽：按真的宽度再往里收一次。
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const over = element.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    if (over > 0) element.style.left = `${Math.max(8, element.offsetLeft - over)}px`;
  }, [menu]);
  if (!menu) return null;
  const width = 380;
  const left = Math.max(8, Math.min(menu.x, (globalThis.innerWidth || width) - width - 8));
  const top = Math.max(68, Math.min(menu.y, (globalThis.innerHeight || 600) - 60 - (actions.length ? 40 : 0) - (blockActions.length ? 40 : 0)));
  return (
    <div ref={root} className="reader-ink-menu" style={{ left, top }} data-ink-menu="true">
      {([["这一段", blockActions], ["书页", actions]] as const).map(([name, items]) => (items.length ? (
        <div key={name} className="reader-ink-menu-actions" role="menu" aria-label={name}>
          {items.map((action) => (
            <Button
              key={action.key}
              className="reader-ink-menu-action"
              role="menuitem"
              title={action.disabled || action.hint}
              disabled={Boolean(action.disabled)}
              onClick={() => {
                action.onSelect();
                onClose();
              }}
            >
              {action.label}
              {action.hint ? <kbd>{action.hint}</kbd> : null}
            </Button>
          ))}
        </div>
      ) : null))}
      {sections.map((section) => <Fragment key={section.id}>{section.render({ page: menu.page, close: onClose })}</Fragment>)}
    </div>
  );
}
