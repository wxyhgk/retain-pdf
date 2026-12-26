// 过程收成一行（2026-12-26）：在想、在翻书的时候照样摊开看得见；正文一写起来就收成「想了 12 秒，翻书 5 次」，点开看全部。
// 哪些算过程见 process-parts.ts。只有一步的本来就是一行，不另外收。
import { createContext, useContext, useMemo, useState, useSyncExternalStore, type PropsWithChildren, type ReactElement } from "react";
import { useAuiState } from "@assistant-ui/react";
import { CaretRightIcon, SMALL_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import { PermissionContext } from "./permission-context.js";
import { answerStarted, isWork, processParts, processSummary, type ProcessPart } from "./process-parts.js";

/** 摊开收起来的过程时，工具一行一个，不再套一层「×5」。 */
export const ProcessFlatContext = createContext(false);

const useParts = () => useAuiState((state) => state.message.parts) as unknown as readonly ProcessPart[];
const useRunning = () => useAuiState((state) => state.message.status?.type === "running");

/** 在原来的分组外面套一层 group-process。 */
export function useProcessGroupBy<Args extends readonly unknown[], Key extends string>(base: (part: never, ...rest: Args) => readonly Key[] | null) {
  const parts = useParts();
  const running = useRunning();
  return useMemo(() => {
    const inside = processParts(parts, running);
    return (part: unknown, ...rest: Args): readonly (Key | "group-process")[] => {
      const path = base(part as never, ...rest) ?? [];
      return inside.has(part as ProcessPart) ? ["group-process", ...path] : path;
    };
  }, [base, parts, running]);
}

export function ProcessGroup({ indices, children }: PropsWithChildren<{ indices: readonly number[] }>): ReactElement {
  const parts = useParts();
  const running = useRunning();
  const store = useContext(PermissionContext);
  useSyncExternalStore(store?.subscribe ?? (() => () => {}), store?.snapshot ?? (() => 0));
  const [picked, setPicked] = useState<boolean | null>(null);
  const mine = indices.flatMap((index) => parts[index] ?? []);
  const several = mine.filter(isWork).length > 1;
  const answered = !running || answerStarted(parts);
  // 等用户点头的在里面：不藏。
  const asks = mine.some((part) => store?.get((part as { toolCallId?: string }).toolCallId ?? ""));
  const folds = several && answered && !asks;
  const open = !folds || (picked ?? false);
  return (
    <div className="ask-process">
      {folds ? (
        <Button className="ask-process-line" aria-expanded={open} onClick={() => setPicked(!open)}>
          {processSummary(mine)}
          <CaretRightIcon {...SMALL_ICON} className="ask-process-caret" aria-hidden />
        </Button>
      ) : null}
      <div className="ask-process-body" data-open={open ? "1" : "0"} inert={!open}>
        <div><ProcessFlatContext.Provider value={folds}>{children}</ProcessFlatContext.Provider></div>
      </div>
    </div>
  );
}
