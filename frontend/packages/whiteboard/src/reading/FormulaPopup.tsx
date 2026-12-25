// 写 / 改一条公式的小框，浮在板上。点到框外、⌘↩、Esc 都是写完；写错了排不出来，框留着说原因。
import type { ReactElement } from "react";
import { Button } from "@retainpdf/ui";

import { FormulaEditor } from "../formula/FormulaEditor.js";

export function FormulaPopup({ value, error, left, top, onChange, onDone }: {
  value: string;
  error: string;
  left: number;
  top: number;
  onChange: (tex: string) => void;
  onDone: () => void;
}): ReactElement {
  return (
    <div className="rb-formula" role="dialog" aria-label="公式" style={{ left, top }}>
      <FormulaEditor value={value} autoFocus onChange={onChange} onDone={onDone} />
      <div className="rb-formula-foot">
        <span role={error ? "alert" : undefined}>{error}</span>
        <Button variant="secondary" size="sm" title="⌘/Ctrl + 回车" onClick={onDone}>好</Button>
      </div>
    </div>
  );
}
