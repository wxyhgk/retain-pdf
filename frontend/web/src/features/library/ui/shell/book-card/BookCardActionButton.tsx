// BookCard 封面 hover 区的圆形操作钮与图标解析。
// 从 BookCard.tsx 机械拆出，行为不变。按钮本身是 @retainpdf/ui 的 IconButton（secondary、lg），只加一层阴影。

import { IconButton, cn } from "@retainpdf/ui";
import type { BookCardAction, LibraryCardItem } from "../../../domain/types.js";
import { BAR_ICON, InfoIcon, LookIcon, TranslatedIcon } from "@retainpdf/icons";

function resolveActionIcon(icon: BookCardAction["icon"]) {
  if (icon == null || icon === "eye") return <LookIcon {...BAR_ICON} aria-hidden="true" />;
  if (icon === "languages") return <TranslatedIcon {...BAR_ICON} aria-hidden="true" />;
  if (icon === "info") return <InfoIcon {...BAR_ICON} aria-hidden="true" />;
  // 自定义 React 节点
  return icon;
}

/**
 * 壳上的单个圆形操作钮(封面 hover 区)。
 * 也可被外部单独 import 复用。
 */
export function BookCardActionButton({
  action,
  item,
  className,
}: {
  action?: BookCardAction | null;
  item?: LibraryCardItem;
  className?: string;
}) {
  const label = `${action?.label || action?.id || "操作"}`.trim();
  return (
    <IconButton
      variant="secondary"
      size="lg"
      label={label}
      data-book-card-action={action?.id || ""}
      className={cn("book-card-action-btn pointer-events-auto shadow-(--ui-shadow-md)", action?.className, className)}
      disabled={Boolean(action?.disabled)}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (action?.disabled) return;
        action?.onClick?.(event, item);
      }}
    >
      {resolveActionIcon(action?.icon)}
    </IconButton>
  );
}
