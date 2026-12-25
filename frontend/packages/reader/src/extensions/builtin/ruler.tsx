// 全书的尺子作为内置扩展（2026-12-26）：画在书页区右边，数据来自批注状态和页边「问过的」（ruler/ReaderRuler.tsx）。
import { ReaderRuler } from "../../ruler/ReaderRuler.js";
import type { ReaderExtension } from "../types.js";

export const readerRulerExtension: ReaderExtension = { id: "ruler", title: "全书的尺子", Component: ReaderRuler };
