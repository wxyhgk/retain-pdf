// 书桌上那些东西的按钮：东西是画在画布里的（desk.ts），这里给每一样盖一个看不见的按钮，点、拖、提示、键盘都走它。
// 点笔、橡皮、便签是拿起来，再点一下（或点笔筒、按 Esc）放回去；按住拖是挪位置，挪哪支笔都是挪整个笔筒；点台灯是开灯、关灯。
import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactElement, type RefObject } from "react";
import { Button } from "@retainpdf/ui";

import { INK_PENS, heldOf, pickTool, type InkHeld } from "../components/react-pdf/InkTools.js";
import type { ReaderInk } from "../hooks/use-reader-ink.js";
import { ROOM_LAMPS, type RoomLamp } from "../shared/state/reader-book-light.js";
import type { BookStage } from "./book-stage.js";
import type { DeskSpot, DeskThing } from "./desk.js";
import { rgbOf } from "./ink-colors.js";

/** 拖过这么远才算挪，不然是点。 */
const DRAG_PX = 5;

/** 从大到小，后面的盖在前面的上面。 */
const THINGS: readonly { key: string; thing: DeskThing; label: string; title: string }[] = [
  { key: "cup", thing: "cup", label: "笔筒", title: "笔筒：按住能挪" },
  { key: "lamp", thing: "lamp", label: "台灯", title: "" },
  { key: "shade", thing: "lamp", label: "", title: "" },
  { key: "pad", thing: "pad", label: "便签", title: "便签：拿一张，点在书上哪里就贴在哪里；按住能挪" },
  { key: "eraser", thing: "eraser", label: "橡皮", title: "橡皮：擦笔迹和高亮（写了批注的高亮不擦），按住能挪" },
  { key: "pencil", thing: "cup", label: "铅笔", title: "铅笔" },
  { key: "accent", thing: "cup", label: "墨色钢笔", title: "墨色钢笔" },
  { key: "highlighter", thing: "cup", label: "荧光笔", title: "荧光笔：顺着字划就是高亮，空白处随手画" },
  { key: "danger", thing: "cup", label: "红色钢笔", title: "红色钢笔" },
  { key: "ok", thing: "cup", label: "绿色钢笔", title: "绿色钢笔" },
];
/** 点着、熄掉怎么说。 */
const ROOM_LIT: Record<RoomLamp, [string, string]> = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };

type BookDeskProps = {
  stage: RefObject<BookStage | null>;
  ink: ReaderInk | null;
  lit: boolean;
  lamp: RoomLamp;
  onLamp: () => void;
  /** 有地方存便签：桌上摆一叠。 */
  pad: boolean;
  /** 手里拿着一张要贴的便签。 */
  sheet: boolean;
  onSheet: (sheet: boolean) => void;
  /** 登记一个「画完一帧叫我」：按钮跟到东西现在的位置。 */
  onFrame: (listener: () => void) => () => void;
};

export function BookDesk({ stage, ink, lit, lamp: kind, onLamp, pad, sheet, onSheet, onFrame }: BookDeskProps): ReactElement {
  const layer = useRef<HTMLDivElement | null>(null);
  const grab = useRef<{ thing: DeskThing; x: number; y: number; dx: number; dy: number; moved: boolean } | null>(null);
  const held = sheet ? "pad" : heldOf(ink);

  useEffect(() => {
    const place = () => {
      const spots = new Map<string, DeskSpot>((stage.current?.desk.spots() ?? []).map((spot: DeskSpot) => [spot.key, spot]));
      for (const button of layer.current?.querySelectorAll<HTMLElement>("[data-desk]") ?? []) {
        const spot = spots.get(button.dataset.desk ?? "");
        button.hidden = !spot;
        if (!spot) continue;
        const style = `translate(${(spot.x - spot.w / 2).toFixed(1)}px, ${(spot.y - spot.h / 2).toFixed(1)}px) rotate(${spot.turn.toFixed(3)}rad)`;
        if (button.style.transform === style) continue;
        Object.assign(button.style, { transform: style, width: `${spot.w.toFixed(1)}px`, height: `${spot.h.toFixed(1)}px` });
      }
    };
    place();
    return onFrame(place);
  }, [onFrame, stage, pad]);

  useEffect(() => stage.current?.desk.lay(pad), [stage, pad]);

  // 手里拿着什么；桌上没有的颜色换成有的。
  useEffect(() => {
    stage.current?.desk.hold(held);
    if (ink?.tool === "pen" && held !== ink.color && stage.current?.desk.on) ink.setColor("danger");
  }, [stage, held, ink]);

  // 笔的颜色跟皮肤。
  useEffect(() => {
    const dress = () => {
      const host = layer.current;
      if (!host) return;
      const [r, g, b] = rgbOf("var(--bg)", host);
      stage.current?.desk.dress(Object.fromEntries(INK_PENS.map((key) => [key, rgbOf(`var(--${key})`, host)])), r + g + b < 300);
    };
    dress();
    const theme = new MutationObserver(dress);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    return () => theme.disconnect();
  }, [stage]);

  const use = (key: string) => {
    if (key === "lamp" || key === "shade") {
      onLamp();
      return;
    }
    if (key === "pad") {
      onSheet(!sheet);
      return;
    }
    onSheet(false);
    if (!ink) return;
    pickTool(ink, key === "cup" ? null : (key as InkHeld));
  };

  const at = (event: ReactPointerEvent<HTMLElement>): [number, number] => {
    const box = layer.current!.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  const down = (thing: DeskThing) => (event: ReactPointerEvent<HTMLElement>) => {
    const desk = stage.current?.desk;
    if (event.button > 0 || !desk) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const [x, y] = at(event);
    const foot = desk.footOf(thing);
    grab.current = { thing, x, y, dx: foot[0] - x, dy: foot[1] - y, moved: false };
  };
  const move = (event: ReactPointerEvent<HTMLElement>) => {
    const held = grab.current;
    const [x, y] = at(event);
    if (!held || !event.buttons) {
      const key = under(event.currentTarget.dataset.desk ?? "", [x, y]);
      event.currentTarget.title = titleOf(key);
      stage.current?.desk.hover(key);
      return;
    }
    if (!held.moved && Math.hypot(x - held.x, y - held.y) < DRAG_PX) return;
    held.moved = true;
    layer.current?.setAttribute("data-dragging", "true");
    stage.current?.desk.drag(held.thing, x + held.dx, y + held.dy);
  };
  const up = () => {
    layer.current?.removeAttribute("data-dragging");
    if (grab.current?.moved) stage.current?.desk.settle(grab.current.thing);
  };
  const click = (key: string) => () => {
    const held = grab.current;
    grab.current = null;
    // 键盘按的没有位置，就是按钮自己那一样。
    if (!held?.moved) use(held ? under(key, [held.x, held.y]) : key);
  };
  /** 几支笔叠在一起，按钮也叠着：到底指着哪支按位置算。 */
  const under = (key: string, [x, y]: [number, number]): string =>
    (THINGS.find((item) => item.key === key)?.thing === "cup" ? stage.current?.desk.penAt(x, y) ?? key : key);
  const titleOf = (key: string): string => {
    if (key === "lamp" || key === "shade") return `${lit ? ROOM_LIT[kind][1] : ROOM_LIT[kind][0]}（按住能挪）`;
    if (held && (key === held || key === "cup")) return "放回去（Esc）";
    return THINGS.find((item) => item.key === key)?.title ?? "";
  };

  return (
    <div ref={layer} className="reader-book-desk" role="group" aria-label="书桌">
      {THINGS.filter(({ thing }) => (thing === "pad" ? pad : ink || thing === "lamp")).map(({ key, thing, label }) => {
        const lamp = thing === "lamp";
        return (
          <Button
            key={key}
            hidden
            className="reader-book-thing"
            data-desk={key}
            aria-label={key === "lamp" ? ROOM_LAMPS.find((item) => item.key === kind)?.label : label || undefined}
            aria-hidden={label ? undefined : true}
            tabIndex={label ? undefined : -1}
            aria-pressed={lamp ? lit : key === "cup" ? undefined : held === key}
            title={titleOf(key)}
            onPointerDown={down(thing)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onPointerLeave={() => stage.current?.desk.hover(null)}
            onClick={click(key)}
          />
        );
      })}
    </div>
  );
}
