// 删了能撤销（2026-12-24）：几秒内接连删的一起撤销；没放回来的留着，能再试，不会因为后端断了一下就没了。
import { useCallback, useEffect, useRef, useState } from "react";

/** 刚删掉的多久之内能撤销（毫秒）。 */
const UNDO_MS = 6000;

/** 放回一样东西；没成要抛错，再叫一次从没成的地方接着来。 */
type Restore = () => Promise<void>;
export type RemovedAnnotations = { label: string; restores: readonly Restore[]; failure: string; serial: number };

export function useAnnotationUndo(resetKey: string) {
  const [removed, setRemoved] = useState<RemovedAnnotations | null>(null);
  const serial = useRef(0);
  const book = useRef(resetKey);
  book.current = resetKey;
  useEffect(() => setRemoved(null), [resetKey]);
  useEffect(() => {
    if (!removed || removed.failure) return undefined;
    const timer = setTimeout(() => setRemoved(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [removed]);

  const offerUndo = useCallback((label: string, restore: Restore) => {
    serial.current += 1;
    const next = serial.current;
    setRemoved((current) => (current
      ? { ...current, label: ` ${current.restores.length + 1} 条`, restores: [...current.restores, restore], serial: next }
      : { label, restores: [restore], failure: "", serial: next }));
  }, []);

  const undo = useCallback(() => {
    if (!removed) return;
    const from = book.current;
    setRemoved(null);
    void (async () => {
      const left: Restore[] = [];
      let failure = "";
      for (const restore of removed.restores) {
        try {
          await restore();
        } catch (error) {
          left.push(restore);
          failure = (error instanceof Error ? error.message : String(error)) || "没存成";
        }
      }
      if (!left.length || book.current !== from) return;
      serial.current += 1;
      const next = serial.current;
      setRemoved((current) => ({ label: removed.label, restores: [...left, ...(current?.restores ?? [])], failure, serial: next }));
    })();
  }, [removed]);
  return { removed, offerUndo, undo };
}
