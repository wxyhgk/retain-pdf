// 旁注钉在右边时这一条的头：和左边「目录」一样，一个名字、一颗图钉。旁注自己跟着书页走（MarginNotes）。
import type { ReactElement } from "react";
import { ITEM_ICON, PinnedIcon } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

export function NotesHead({ onUnpin }: { onUnpin: () => void }): ReactElement {
  return (
    <div className="reader-notes-head">
      <span>旁注</span>
      <Button className="reader-side-pin" aria-label="取消固定" title="取消固定" aria-pressed onClick={onUnpin}>
        <PinnedIcon {...ITEM_ICON} aria-hidden />
      </Button>
    </div>
  );
}
