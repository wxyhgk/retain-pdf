export declare const ROOM_WINDOWS: readonly [{
    readonly key: "day";
    readonly label: "平常";
}, {
    readonly key: "sun";
    readonly label: "晴窗";
}, {
    readonly key: "rain";
    readonly label: "雨窗";
}, {
    readonly key: "fire";
    readonly label: "炉火";
}];
export declare const ROOM_LAMPS: readonly [{
    readonly key: "desk";
    readonly label: "台灯";
}, {
    readonly key: "oil";
    readonly label: "油灯";
}, {
    readonly key: "candle";
    readonly label: "蜡烛";
}];
export type RoomWindow = (typeof ROOM_WINDOWS)[number]["key"];
export type RoomLamp = (typeof ROOM_LAMPS)[number]["key"];
export declare const normalizeRoomWindow: (value: unknown) => RoomWindow;
export declare const normalizeRoomLamp: (value: unknown) => RoomLamp;
//# sourceMappingURL=reader-book-light.d.ts.map