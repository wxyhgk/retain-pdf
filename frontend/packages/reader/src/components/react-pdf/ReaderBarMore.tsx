// 底栏最右边的「更多」：一行放不下时（手机、停靠栏开着，见 use-bar-fit.ts）收进来的几样，往上弹出一张带名字的单子。
import { useEffect, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { Button } from "@retainpdf/ui";

import { BAR_ICON, MoreIcon } from "@retainpdf/icons";

export function ReaderBarMore({ children }: { children: (close: () => void) => ReactNode }): ReactElement {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement | null>(null);
  const close = () => setOpen(false);
  useEffect(() => {
    if (!open) return undefined;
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
  }, [open]);
  return (
    <div className="reader-bar-more" ref={root}>
      <Button className="reader-react-hud-btn" aria-label="更多" title="更多" aria-expanded={open} aria-pressed={open} onClick={() => setOpen((now) => !now)}>
        <MoreIcon {...BAR_ICON} aria-hidden />
      </Button>
      {open ? <div className="reader-bar-more-panel reader-floating-surface" role="group" aria-label="更多">{children(close)}</div> : null}
    </div>
  );
}

/** 栏里的一颗按钮：在栏上只有图标；在「更多」里（name 给了）是一行，图标后面写名字，灰着的在名字底下写原因（触屏没有悬停）。 */
export function ReaderBarItem({ name, note, children, className, ...button }: { name?: string; note?: string } & ComponentProps<typeof Button>): ReactElement {
  if (!name) return <Button className={className} {...button}>{children}</Button>;
  return (
    <Button className={`${className ?? ""} reader-bar-more-row`} {...button}>
      {children}
      <span className="reader-bar-more-text">
        <span>{name}</span>
        {note ? <small>{note}</small> : null}
      </span>
    </Button>
  );
}
