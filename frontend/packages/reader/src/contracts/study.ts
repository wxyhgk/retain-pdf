// 学习版（译文里换进一部分原文的英文词）要用的后端能力。形状照抄契约 study-words.v1 的 RecordStudyWordsInput：宿主原样发出去，不用再改名字。

/** 点了一次词。click_id 自己生成：没收到回复就整批重发，后端按它认，不会记两遍。 */
export type ReaderStudyClick = {
  click_id: string;
  translation_version_id: string | null;
  lemma: string;
  word: string;
  zh: string;
  kind: "general" | "term";
  page: number;
  block_id: string;
  /** 点的时候所在的那句译文。 */
  sentence: string;
  clicked_at: number;
};

/** 见到了书里的一处；同一处一天只算一次，重复送没关系。seen_on 是用户这边的日期。 */
export type ReaderStudySighting = { lemma: string; zh: string; kind: "general" | "term"; page: number; block_id: string; seen_on: string };

export type ReaderStudyWordsPort = {
  /** 记一批，要么全成要么全不成。错误照抛，Error 带 status（4xx 是这一批本身不对，重发也没用）。 */
  record: (documentId: string, batch: { clicks: ReaderStudyClick[]; seen: ReaderStudySighting[] }) => Promise<unknown>;
};

const beforeKey = (documentId: string) => `retainpdf:reader:before-study:v1:${documentId}`;

/** 换到学习版之前读的是哪一份（null 是自动）。详情页「读学习版」和阅读页的「学习版」都记，换回译文时还读它。 */
export function rememberBeforeStudy(documentId: string, versionId: string | null): void {
  try {
    localStorage.setItem(beforeKey(documentId), versionId ?? "");
  } catch {
    // 记不住就换回自动。
  }
}

export function versionBeforeStudy(documentId: string): string | null {
  try {
    return localStorage.getItem(beforeKey(documentId)) || null;
  } catch {
    return null;
  }
}
