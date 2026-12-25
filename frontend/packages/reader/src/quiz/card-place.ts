// 题卡放哪：书页旁边，不盖住出处。右边放得下放右边，再左边；都放不下就停在书页区右下角，出处往上滚着露出来。
export type Box = { left: number; top: number; right: number; bottom: number };

export const CARD_GAP = 12;

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(value, high));

/** room 是能放的地方（顶上、底下的条和右边的尺子已经让开）；page 是出处那一页，source 是出处那一处，都是屏幕坐标。 */
export function placeCard({ room, page, source, width, height }: { room: Box; page: Box | null; source: Box | null; width: number; height: number }): { left: number; top: number } {
  const corner = { left: Math.max(room.left, room.right - width), top: Math.max(room.top, room.bottom - height) };
  if (!page) return corner;
  const top = clamp(source ? (source.top + source.bottom) / 2 - height / 2 : page.top, room.top, corner.top);
  const right = page.right + CARD_GAP;
  if (right + width <= room.right) return { left: right, top };
  const left = page.left - CARD_GAP - width;
  if (left >= room.left) return { left, top };
  return corner;
}

/** 出处要滚多少才看得见（正数往下滚）：露在 room 里、不在卡片底下就不动。 */
export function revealBy({ room, source, card }: { room: Box; source: Box; card: Box | null }): number {
  const beside = !card || card.left >= source.right || card.right <= source.left;
  const bottom = beside ? room.bottom : Math.max(room.top, Math.min(room.bottom, card.top - 8));
  if (source.top >= room.top && source.bottom <= bottom) return 0;
  // 比露得出来的地方还高：从头看起。
  const slack = Math.max(0, bottom - room.top - (source.bottom - source.top));
  return source.top - (room.top + Math.min(slack / 2, 120));
}
