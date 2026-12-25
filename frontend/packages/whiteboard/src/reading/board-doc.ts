// 一本书一张板存下来的样子。元素是 Excalidraw 的，公式图不存（TeX 在元素的 customData 里，打开时重排），只存截图。
import type { BoardScript } from "../script/types.js";

/** 出处：板上的东西挂在书的哪一处。 */
export type SourceRef = { page: number; itemId?: string; pane?: "source" | "translated" };

export type BoardImage = { mimeType: string; dataURL: string };

/** 讲过的一份：脚本存着，重看不再问 AI。text 是当时选的那段字。 */
export type BoardLesson = { id: string; title: string; text: string; source: SourceRef; script: BoardScript };

/** Excalidraw 的元素；这里只认自己用得到的几样。 */
export type BoardElement = {
  id: string;
  type: string;
  version: number;
  versionNonce?: number;
  isDeleted?: boolean;
  fileId?: string | null;
  customData?: Record<string, unknown>;
  [key: string]: unknown;
};

export type BoardView = { scrollX: number; scrollY: number; zoom: number };

export type BoardDoc = {
  elements: BoardElement[];
  images: Record<string, BoardImage>;
  lessons: BoardLesson[];
  /** 上次看到哪儿；没有就把板上的东西都收进来。 */
  view: BoardView | null;
};

export const EMPTY_BOARD: BoardDoc = { elements: [], images: {}, lessons: [], view: null };

/** 两边都改过（两个窗口开着同一本书）：同一个元素留版本新的，只有一边有的都留下——宁可多，不丢。 */
export function mergeBoards(mine: BoardDoc, theirs: BoardDoc): BoardDoc {
  const other = new Map(theirs.elements.map((element) => [element.id, element]));
  const elements = mine.elements.map((element) => {
    const twin = other.get(element.id);
    other.delete(element.id);
    return twin && twin.version > element.version ? twin : element;
  });
  const lessons = new Map([...theirs.lessons, ...mine.lessons].map((lesson) => [lesson.id, lesson]));
  return {
    elements: [...elements, ...other.values()],
    images: { ...theirs.images, ...mine.images },
    lessons: [...lessons.values()],
    view: mine.view,
  };
}
