"use strict";

// retain-pdf-rendering/retain/cover-cut
//
// A cover erases a text block's source before its translation is drawn. OCR
// boxes of a paragraph and the display formula next to it often overlap by a
// few points (the paragraph's last line is short and the formula's top is
// level with it), and the formula is kept as it is in the base page: a cover
// painted over the whole text box cut the top off the formula. So a cover
// leaves the formula boxes out and is painted in pieces around them.

const VectorObstacles = require("./vector-obstacles.js");

// The strips beside a formula reach this far into the piece above / below, so
// no hairline of the source shows between them when a page is scaled. Small:
// hosts add up the areas of a block's covers.
const SEAM_PT = 0.5;
// A formula box over more than this share of the cover is a box around the
// text (OCR put the text inside the formula), not a neighbour: keep the cover.
const MAX_CUT_SHARE = 0.5;

const area = rect => Math.max(0, rect[2] - rect[0]) * Math.max(0, rect[3] - rect[1]);
const overlapArea = (a, b) => area([Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]);

function cutOne(rect, hole) {
  const pieces = VectorObstacles.subtract(rect, hole);
  return pieces.map(piece => {
    // Pieces of the full width are the ones above and below; the others stand beside the hole.
    if (piece[0] === rect[0] && piece[2] === rect[2]) return piece;
    return [piece[0], Math.max(rect[1], piece[1] - SEAM_PT), piece[2], Math.min(rect[3], piece[3] + SEAM_PT)];
  });
}

// cover, formula boxes -> the rectangles to paint, or null when nothing is cut.
function cutCover(cover, formulas) {
  const holes = formulas.filter(box => {
    const shared = overlapArea(cover, box);
    return shared > 0 && shared <= area(cover) * MAX_CUT_SHARE;
  });
  if (!holes.length) return null;
  let pieces = [cover];
  for (const hole of holes) pieces = pieces.flatMap(piece => cutOne(piece, hole));
  return pieces;
}

// paint: the model's paint map; pages: the document's pages. Adds `covers`
// to the entries whose cover reaches into a kept formula's box.
function cutCovers(pages, paint) {
  let cut = 0;
  for (const page of pages) {
    const blocks = page.blocks || [];
    const formulas = blocks.filter(block => block.type === "formula" && !paint[String(block.block_id)])
      .map(block => (block.bbox || []).map(Number))
      .filter(box => box.length === 4 && box.every(Number.isFinite));
    if (!formulas.length) continue;
    for (const block of blocks) {
      const entry = paint[String(block.block_id)];
      if (!entry || !Array.isArray(entry.cover)) continue;
      const covers = cutCover(entry.cover.map(Number), formulas);
      if (!covers) continue;
      entry.covers = covers;
      cut += 1;
    }
  }
  return cut;
}

module.exports = { cutCover, cutCovers, SEAM_PT };
