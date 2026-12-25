// 书页区怎么摆（2026-12-25 用户挑了「学者版」：「以这个为主，目前都挤到最下面了」）。按真量出来的空白分三种，不按屏幕宽度猜：
// - wide：书页两边都空着一大截。左边写目录，右边写旁注，工具在四个角上，一直在；
// - tight：书页占满了（对照、双页、放大、右边停着面板）。四个角还是那几样，顶上一行照旧，底下的往下读就收，鼠标到底下再出来；
// - phone：窄。底下一条线（ReaderLine）。
import { useLayoutEffect, useState } from "react";

import { READER_PAGE_ATTR, READER_PDF_PANE_CLASS } from "../../pdf/reader-dom-contract.js";

export type StageForm = "wide" | "tight" | "phone";
/** 字段叫 shape 不叫 form：压缩后的 `x.form!==` 会被 Tailwind 扫成类名 `form!`，主页样式里就多出一条。 */
export type StageRoom = { shape: StageForm; /** 书页两边各空多宽（取窄的那边，像素）。 */ side: number };

/** 四个角一行放得下要这么宽。 */
export const PHONE_STAGE = 800;
/** 写得下目录、旁注（和 margin-place.ts 的 wide 一条线）；手指点的按钮大一圈，要更宽。 */
export const SIDE_FROM = 250;
export const SIDE_FROM_TOUCH = 380;

export function stageForm(width: number, side: number, touch = false): StageForm {
  if (width < PHONE_STAGE) return "phone";
  return side >= (touch ? SIDE_FROM_TOUCH : SIDE_FROM) ? "wide" : "tight";
}

/** `page` 是眼下第几页；书页还没画出来时先不动。 */
export function useStageRoom(stage: HTMLElement | null, page: number): StageRoom {
  const [room, setRoom] = useState<StageRoom>({ shape: "tight", side: 0 });
  useLayoutEffect(() => {
    if (!stage) return undefined;
    const touch = globalThis.matchMedia?.("(pointer: coarse)").matches ?? false;
    const measure = () => {
      const area = stage.getBoundingClientRect();
      if (!area.width) return;
      // 双页时这一页可能在右边：连前后一页一起量。
      const pages = [page - 1, page, page + 1]
        .flatMap((at) => [...stage.querySelectorAll(`.${READER_PDF_PANE_CLASS}[data-reader-visible="true"] [${READER_PAGE_ATTR}="${at}"]`)])
        .map((slot) => slot.getBoundingClientRect())
        .filter(({ width }) => width > 0);
      setRoom((current) => {
        const side = pages.length
          ? Math.max(0, Math.floor(Math.min(Math.min(...pages.map(({ left }) => left)) - area.left, area.right - Math.max(...pages.map(({ right }) => right)))))
          : current.side;
        const shape = stageForm(area.width, side, touch);
        return shape === current.shape && side === current.side ? current : { shape, side };
      });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    // 缩放、换单双页、进出对照，书页那一摞的大小都会变；换看法时栏是藏起来的，不会卸掉。
    const observer = new ResizeObserver(measure);
    for (const element of [stage, ...stage.querySelectorAll(`.${READER_PDF_PANE_CLASS}, .${READER_PDF_PANE_CLASS} > *`)]) observer.observe(element);
    return () => observer.disconnect();
  }, [stage, page]);
  return room;
}
