// 夹在书里的书签：样子画在画布里（folio/markers.js），这里给露在书顶的那一截盖一个看不见的按钮。
// 指着它抬起来一点，提示是哪一页、哪一节；点一下翻到那一页，书合着就在那儿翻开。加、去书签照旧是底栏那一颗。
import { useEffect, useRef, type ReactElement, type RefObject } from "react";
import { Button } from "@retainpdf/ui";

import type { ReaderBookmark } from "../shared/state/reader-bookmarks.js";
import type { BookStage } from "./book-stage.js";

export function BookFlags({ stage, bookmarks, onFrame }: {
  stage: RefObject<BookStage | null>;
  bookmarks: readonly ReaderBookmark[];
  /** 登记一个「画完一帧叫我」：按钮跟到书签现在的位置。 */
  onFrame: (listener: () => void) => () => void;
}): ReactElement {
  const layer = useRef<HTMLDivElement | null>(null);
  const pages = bookmarks.map(({ page }) => page).join();
  useEffect(() => { stage.current?.setFlags(pages ? pages.split(",").map(Number) : []); }, [stage, pages]);

  useEffect(() => {
    const place = () => {
      for (const button of layer.current?.querySelectorAll<HTMLElement>("[data-flag]") ?? []) {
        const box = stage.current?.flagBox(button.dataset.flag);
        button.hidden = !box;
        if (!box) continue;
        const style = `translate(${(box.l - 3).toFixed(1)}px, ${(box.t - 3).toFixed(1)}px)`;
        if (button.style.transform === style) continue;
        Object.assign(button.style, { transform: style, width: `${(box.r - box.l + 6).toFixed(1)}px`, height: `${Math.max(0, box.b - box.t + 3).toFixed(1)}px` });
      }
    };
    place();
    return onFrame(place);
  }, [stage, onFrame, pages]);

  const raise = (key: string | null) => () => stage.current?.raiseFlag(key);
  return (
    <div ref={layer} className="reader-book-desk" role="group" aria-label="书签">
      {bookmarks.map(({ page, label }) => {
        const key = `b${page}`;
        const name = `第 ${page} 页${label ? ` · ${label}` : ""}`;
        return (
          <Button
            key={key}
            hidden
            className="reader-book-thing"
            data-flag={key}
            aria-label={`书签：${name}`}
            title={name}
            onPointerEnter={raise(key)}
            onPointerLeave={raise(null)}
            onFocus={raise(key)}
            onBlur={raise(null)}
            onClick={() => stage.current?.openAt(page)}
          />
        );
      })}
    </div>
  );
}
