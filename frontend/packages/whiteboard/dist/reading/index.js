// @retainpdf/whiteboard/reading —— 阅读页的白板（连 Excalidraw）。只能按需加载：import("@retainpdf/whiteboard/reading")。
import "@excalidraw/excalidraw/index.css";
import "../../styles/reading-board.css";
export { ReadingBoard } from "./ReadingBoard.js";
export { BoardNotice } from "./BoardNotice.js";
export { createIndexedDbBoardStore, storageProblem } from "./board-store.js";
export { createBoardSaver, openBoard } from "./board-saver.js";
export { lessonPrompt, parseLesson } from "../script/lesson.js";
