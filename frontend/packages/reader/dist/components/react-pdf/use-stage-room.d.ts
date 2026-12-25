export type StageForm = "wide" | "tight" | "phone";
/** 字段叫 shape 不叫 form：压缩后的 `x.form!==` 会被 Tailwind 扫成类名 `form!`，主页样式里就多出一条。 */
export type StageRoom = {
    shape: StageForm; /** 书页两边各空多宽（取窄的那边，像素）。 */
    side: number;
};
/** 四个角一行放得下要这么宽。 */
export declare const PHONE_STAGE = 800;
/** 写得下目录、旁注（和 margin-place.ts 的 wide 一条线）；手指点的按钮大一圈，要更宽。 */
export declare const SIDE_FROM = 250;
export declare const SIDE_FROM_TOUCH = 380;
export declare function stageForm(width: number, side: number, touch?: boolean): StageForm;
/** `page` 是眼下第几页；书页还没画出来时先不动。 */
export declare function useStageRoom(stage: HTMLElement | null, page: number): StageRoom;
//# sourceMappingURL=use-stage-room.d.ts.map