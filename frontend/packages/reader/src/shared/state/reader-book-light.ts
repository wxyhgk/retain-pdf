// 「书本」的光：窗外是什么天，桌上摆哪种灯（book/room-lights.ts）。和书桌上的东西一样记在这台电脑上，不分书。
export const ROOM_WINDOWS = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" },
] as const;

export const ROOM_LAMPS = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" },
] as const;

export type RoomWindow = (typeof ROOM_WINDOWS)[number]["key"];
export type RoomLamp = (typeof ROOM_LAMPS)[number]["key"];

export const normalizeRoomWindow = (value: unknown): RoomWindow => ROOM_WINDOWS.find(({ key }) => key === value)?.key ?? "day";
export const normalizeRoomLamp = (value: unknown): RoomLamp => ROOM_LAMPS.find(({ key }) => key === value)?.key ?? "desk";
