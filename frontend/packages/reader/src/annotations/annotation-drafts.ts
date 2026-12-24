// 批注里写了还没存成的字（2026-12-24）：每敲一下记一份，存成了才清掉。
// 内存里一份管这次打开；localStorage 里一份管没来得及存的（刷新、关页签、按浏览器返回时阅读页整个被拿掉，不会有收尾的机会），下次打开接着存。
/** text 是写的字；base 是动笔时原来的字，存的时候拿它看这中间别处改没改过。 */
export type AnnotationDraft = { text: string; base: string };

export type AnnotationDrafts = {
  get: (key: string) => AnnotationDraft | null;
  set: (key: string, draft: AnnotationDraft | null) => void;
  keys: () => string[];
};

/** 「给这一页记一笔」那个框的键；base 里放页码。 */
export const PAGE_DRAFT = "page";

const PREFIX = "retainpdf:reader:annotation-draft:v1:";
const books = new Map<string, AnnotationDrafts>();

function readStored(prefix: string): Map<string, AnnotationDraft> {
  const found = new Map<string, AnnotationDraft>();
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const name = localStorage.key(index);
      if (!name?.startsWith(prefix)) continue;
      const draft = JSON.parse(localStorage.getItem(name) || "null");
      if (typeof draft?.text === "string" && typeof draft.base === "string") found.set(name.slice(prefix.length), { text: draft.text, base: draft.base });
    }
  } catch { /* 本机存不了：只有内存里那份 */ }
  return found;
}

export function annotationDrafts(documentId: string): AnnotationDrafts {
  const known = books.get(documentId);
  if (known) return known;
  const prefix = `${PREFIX}${documentId}:`;
  const drafts = documentId ? readStored(prefix) : new Map<string, AnnotationDraft>();
  const store: AnnotationDrafts = {
    get: (key) => drafts.get(key) ?? null,
    set: (key, draft) => {
      if (draft) drafts.set(key, draft);
      else drafts.delete(key);
      if (!documentId) return;
      try {
        if (draft) localStorage.setItem(prefix + key, JSON.stringify(draft));
        else localStorage.removeItem(prefix + key);
      } catch { /* 同上 */ }
    },
    keys: () => [...drafts.keys()],
  };
  books.set(documentId, store);
  return store;
}

/** 只给测试：当作重新打开了页面，只剩本机存的那份。 */
export function forgetAnnotationDraftsInMemory(): void {
  books.clear();
}
