// 板底下的一句话：正在写讲解、没存上、没放上去……带一两个按钮。
import type { ReactElement, ReactNode } from "react";
import { Button } from "@retainpdf/ui";

export function BoardNotice({ children, actions, alert = false }: { children: ReactNode; actions: ReadonlyArray<{ label: string; onSelect: () => void }>; alert?: boolean }): ReactElement {
  return (
    <div className="rb-notice" role={alert ? "alert" : "status"}>
      <span>{children}</span>
      {actions.map(({ label, onSelect }) => <Button key={label} variant="ghost" size="sm" onClick={onSelect}>{label}</Button>)}
    </div>
  );
}
