// @retainpdf/whiteboard/reading —— 阅读页的白板（连 Excalidraw）。只能按需加载：import("@retainpdf/whiteboard/reading")。
import "@excalidraw/excalidraw/index.css";
import "../../styles/reading-board.css";

export { ReadingBoard, type BoardHandle, type ReadingBoardProps } from "./ReadingBoard.js";
export { BoardNotice } from "./BoardNotice.js";
export type { BoardDoc, BoardLesson, SourceRef } from "./board-doc.js";
export { createIndexedDbBoardStore, storageProblem, type BoardStore } from "./board-store.js";
export { createBoardSaver, openBoard, type BoardSaver } from "./board-saver.js";
export { lessonPrompt, parseLesson } from "../script/lesson.js";
