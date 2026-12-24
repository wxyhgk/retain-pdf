// 删掉以后底下浮一句，几秒内能撤销（2026-12-24）：书页上、便签卡、批注面板里删的都走这一条，不再先问「删掉这条？」。
import type { ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import type { RemovedAnnotations } from "./use-annotation-undo.js";

export function AnnotationUndo({ removed, onUndo }: { removed: RemovedAnnotations | null; onUndo: () => void }): ReactElement | null {
  if (!removed) return null;
  return (
    <div key={removed.serial} className="reader-note-saved" role="status">
      <span title={removed.failure || undefined}>{removed.failure ? "没放回来" : `已删除${removed.label}`}</span>
      <Button className="reader-note-saved-show" onClick={onUndo}>{removed.failure ? "重试" : "撤销"}</Button>
    </div>
  );
}
