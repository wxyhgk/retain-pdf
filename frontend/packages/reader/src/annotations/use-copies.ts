// 这本书最近复制的几段：书页上一复制就记一条。
import { useEffect, useState } from "react";

import { addReaderCopy, onReaderCopy, readReaderCopies, type ReaderCopy } from "../shared/state/reader-copies.js";

export function useReaderCopies(scope: string): readonly ReaderCopy[] {
  const [copies, setCopies] = useState<readonly ReaderCopy[]>(() => readReaderCopies(scope));
  useEffect(() => {
    setCopies(readReaderCopies(scope));
    return onReaderCopy((entry) => setCopies(addReaderCopy(scope, entry)));
  }, [scope]);
  return copies;
}
