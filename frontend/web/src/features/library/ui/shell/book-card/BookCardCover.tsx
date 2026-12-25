// BookCard 封面区：封面图 / PDF 占位、状态徽标、处理中 loading 与底部进度条。
// 从 BookCard.tsx 机械拆出，DOM/class 不变。

import { cn } from "@retainpdf/ui/lib/utils";
import { BadgeIcon } from "../../display/library-card-badge-icon.jsx";
import { BookCardProcessingOverlay } from "../../display/BookCardProcessingOverlay.jsx";
import type { LibraryCardBadge } from "../../../domain/types.js";
import { COVER_ICON, PageIcon } from "@retainpdf/icons";

export function BookCardCover({
  coverUrl,
  badge,
  processing,
  percent,
}: {
  coverUrl?: string | null;
  badge?: LibraryCardBadge | null;
  processing: boolean;
  percent: number;
}) {
  return (
    <>
      {coverUrl ? (
        <img src={coverUrl} alt="" className="h-full w-full bg-paper object-contain" />
      ) : (
        <div className="book-cover-placeholder relative flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-muted/60 to-background text-muted-foreground/50">
          {/* 装饰位钩子：无封面书的占位图（装饰包 ornaments.cover-placeholder） */}
          <span className="theme-ornament" data-ornament="cover-placeholder" aria-hidden="true" />
          <PageIcon {...COVER_ICON} aria-hidden="true" />
          <span className="text-[10px] text-muted-foreground/60">PDF</span>
        </div>
      )}

      {/* 进行中：封面中央 loading，不在右上角写 OCR/翻译/渲染（易截断） */}
      {processing ? <BookCardProcessingOverlay /> : null}

      {/* 右上角终态/馆藏：禁止 truncate/flex 收缩，否则「已翻译」会被裁成省略号 */}
      {badge && !processing ? (
        <div className="pointer-events-none absolute right-2 top-2 z-10 max-w-[none]">
          <span
            className={cn(
              "book-card-status-badge inline-flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-full pl-1.5 pr-2 text-[10px] font-medium leading-none shadow-sm",
              badge.cls,
            )}
            data-badge-label={badge.label}
            data-badge-icon={badge.icon}
          >
            <BadgeIcon name={badge.icon} />
            <span className="shrink-0 whitespace-nowrap">{badge.label}</span>
          </span>
        </div>
      ) : null}

      {processing && Number.isFinite(percent) ? (
        <div className="absolute inset-x-0 bottom-0 z-10 h-1 bg-scrim/15">
          <div
            className="h-full bg-primary transition-[width] duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      ) : null}
    </>
  );
}
