// 封面上烫的、目录上面写的书名：书库里的那个（用户能改），用到时问一次；没问到就用任务自带的。
import { useEffect, useState } from "react";

import { readerSessionDataPort } from "../external.js";
import { isJobIdLikeTitle } from "../hooks/reader-session/session-helpers.js";

export function useBookTitle(on: boolean, documentId = "", jobTitle = ""): string {
  const [found, setFound] = useState({ documentId: "", title: "" });
  useEffect(() => {
    if (!on || !documentId) return undefined;
    let stale = false;
    void Promise.resolve(readerSessionDataPort().fetchDocument?.(documentId))
      .then((doc) => { if (!stale) setFound({ documentId, title: `${doc?.title || ""}`.trim() }); })
      .catch(() => {}); // 没问到：用任务的名字，不用告诉用户。
    return () => { stale = true; };
  }, [on, documentId]);
  const own = found.documentId === documentId ? found.title : "";
  return (isJobIdLikeTitle(own) ? jobTitle : own).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
