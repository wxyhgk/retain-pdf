// 照搬 assistant-ui 官方组件（MIT，https://r.assistant-ui.com；shadcn/ 下是 shadcn/ui，MIT）。只改了引用路径（@/ 别名换成相对路径）。
// 别的不改，方便对着上游更新；我们的改动写在外面（../window/）。
// 2026-12-25 图标换成自己的 @retainpdf/icons：只改引入那几行（用 as 换名），调用处照上游。
// RetainPDF 的改动（提示文字换中文）。

import { useId, useState, type ComponentProps } from "react";
import {
  DoneIcon as CheckIcon,
  LoadingIcon as Loader2Icon,
  ZoomOutIcon as MinusIcon,
  CloseIcon as XIcon,
} from "@retainpdf/icons";
import { cn } from "../lib/utils.js";
import { ghostButton, mono } from "./surfaces.js";
import { clamp } from "../utils/range.js";

export type TodoStatus = "pending" | "active" | "done" | "failed" | "cancelled";

export interface TodoItem {
  id: string;
  text: string;
  status: TodoStatus;
  description?: string | undefined;
  reason?: string | undefined;
}

export function TodoList({
  items,
  revision,
  title = "计划",
  description,
  maxVisible,
  className,
  ...props
}: Omit<ComponentProps<"div">, "children" | "items" | "revision" | "title"> & {
  items: readonly TodoItem[];
  revision?: number | undefined;
  title?: string | undefined;
  description?: string | undefined;
  maxVisible?: number | undefined;
}) {
  const done = items.filter((item) => item.status === "done").length;
  const total = items.filter((item) => item.status !== "cancelled").length;
  const visibleCount = Math.floor(
    clamp(maxVisible ?? items.length, 0, items.length),
  );
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const hiddenItems = items.filter(
    (item, index) =>
      index >= visibleCount &&
      item.status !== "active" &&
      item.status !== "failed",
  );
  const canFold = maxVisible !== undefined && hiddenItems.length > 0;

  return (
    <div
      data-slot="todo-list"
      className={cn("flex w-full max-w-sm flex-col gap-3", className)}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[length:var(--ui-text-md,13px)] font-medium">{title}</span>
          {description ? (
            <p className="text-muted-foreground text-xs leading-4 break-words">
              {description}
            </p>
          ) : null}
        </div>
        <span
          className={cn(
            mono,
            "text-muted-foreground shrink-0 whitespace-nowrap tabular-nums",
          )}
        >
          {revision === undefined
            ? `${done}/${total}`
            : `${done}/${total} · 第 ${revision} 版`}
        </span>
      </div>
      <ul id={listId} className="flex flex-col gap-1">
        {items.map((item, index) => {
          const collapsed =
            canFold &&
            index >= visibleCount &&
            item.status !== "active" &&
            item.status !== "failed";
          const rowClassName =
            "fade-in slide-in-from-bottom-1 animate-in fill-mode-both flex items-start gap-2.5 py-0.5 text-[length:var(--ui-text-md,13px)] duration-300 motion-reduce:animate-none";
          const row = (
            <>
              <span
                aria-hidden
                className="flex size-4 h-5 shrink-0 items-center justify-center"
              >
                {item.status === "done" ? (
                  <span className="border-foreground/20 bg-foreground/[0.06] flex size-3.5 items-center justify-center rounded-[5px] border">
                    <CheckIcon className="text-muted-foreground size-2.5" />
                  </span>
                ) : item.status === "failed" ? (
                  <span className="flex size-3.5 items-center justify-center rounded-[5px] border border-red-600/25 bg-red-600/[0.08] dark:border-red-400/25 dark:bg-red-400/[0.08]">
                    <XIcon className="size-2.5 text-red-600 dark:text-red-400" />
                  </span>
                ) : item.status === "cancelled" ? (
                  <span className="border-foreground/15 text-muted-foreground flex size-3.5 items-center justify-center rounded-[5px] border">
                    <MinusIcon className="size-2.5" />
                  </span>
                ) : item.status === "active" ? (
                  <Loader2Icon className="size-3.5 animate-spin text-blue-500 motion-reduce:animate-none dark:text-blue-400" />
                ) : (
                  <span className="border-foreground/15 size-3.5 rounded-[5px] border" />
                )}
              </span>
              <span className="sr-only">{item.status}</span>
              <div className="min-w-0 flex-1 leading-5 break-words">
                <span
                  className={cn(
                    item.status === "done" &&
                      "text-muted-foreground line-through decoration-[1.5px]",
                    item.status === "active" && "text-foreground/90",
                    item.status === "pending" && "text-muted-foreground",
                    item.status === "failed" &&
                      "text-red-600 dark:text-red-400",
                    item.status === "cancelled" &&
                      "text-muted-foreground line-through decoration-[1.5px]",
                  )}
                >
                  {item.text}
                </span>
                {item.status === "failed" ? (
                  item.reason ? (
                    <p className="text-muted-foreground text-xs leading-4 break-words">
                      {item.reason}
                    </p>
                  ) : null
                ) : item.status !== "cancelled" && item.description ? (
                  <p className="text-muted-foreground text-xs leading-4 break-words">
                    {item.description}
                  </p>
                ) : null}
              </div>
            </>
          );

          if (collapsed && !expanded) return null;

          return (
            <li
              key={item.id}
              data-status={item.status}
              className={rowClassName}
            >
              {row}
            </li>
          );
        })}
      </ul>
      {canFold ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((current) => !current)}
          className={cn(
            ghostButton,
            "self-start px-2 py-1 text-xs font-medium",
          )}
        >
          {expanded ? "收起" : `还有 ${hiddenItems.length} 项`}
        </button>
      ) : null}
    </div>
  );
}
