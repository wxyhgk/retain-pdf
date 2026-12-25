// 一页的书签夹在哪：哪一张的哪一面、横着在哪儿露头、什么红。样子在 folio/markers.js。
export type BookFlag = { key: string; page: number; k: number; front: boolean; u: number; tone: string };

/** 都是红的，但挨着的两条深浅差一点。 */
const TONES = ["#b3262c", "#a31d25", "#bf3431"];

/** k：第几张；front：在这一张的正面。u：横着在哪（0 书缝，1 外边），按页码岔开，同一页每次都在同一处。 */
export const flagOf = (page: number, k: number, front: boolean): BookFlag => ({
  key: `b${page}`, page, k, front, u: 0.3 + 0.58 * ((page * 0.6180339887) % 1), tone: TONES[page % TONES.length],
});
