// 封面中央「处理中」加载层：排队/OCR/翻译/渲染时用，不在角标写过程文案。

import { LoadingIcon } from "@retainpdf/icons";
import { cn } from "@retainpdf/ui/lib/utils";

type BookCardProcessingOverlayProps = {
  /** 列表缩略图用更小尺寸 */
  compact?: boolean;
  className?: string;
};

export function BookCardProcessingOverlay({
  compact = false,
  className = "",
}: BookCardProcessingOverlayProps) {
  return (
    <div
      className={cn(
        "book-card-processing-overlay pointer-events-none absolute inset-0 z-[5] flex items-center justify-center",
        "bg-scrim/25 backdrop-blur-[1px]",
        className,
      )}
      data-processing="true"
      aria-hidden="true"
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-full bg-paper/90 shadow-(--ui-shadow-md)",
          compact ? "h-7 w-7" : "h-11 w-11",
        )}
      >
        <LoadingIcon
          className={cn(
            "animate-spin text-primary [animation-duration:0.85s]",
            compact ? "h-3.5 w-3.5" : "h-5 w-5",
          )}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
