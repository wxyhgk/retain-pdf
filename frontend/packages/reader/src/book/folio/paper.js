// Paper: what a book is printed on, and the state it is in.
//
// A paper is a type (book wove, bright offset, antique, laid, Bible, newsprint, coated): its own sheet, made fibre by
// fibre (tools/textures/paper.py, papermaps.js), and its physical properties from mill data (docs/ANALYSIS.md §16–17).
// The settings then move it anywhere: weight (20–300 gsm), surface (glass … very rough), sheen (matte … gloss), shade (brilliant
// white … deep buff), and the book's condition: age and wear (what they leave on
// leaves, page block and binding: years.js; a worn leaf is also softer). A type's own values sit inside those ranges, where the real paper is; the ends are for anything else.
// A book set here in an old manner may ask for what that was written on (SKINS: papyrus, parchment, ...).
// Every book follows the library's paper unless it has its own (meta.paper). "Book wove" at its own values is
// exactly the paper Folio always had.
//
// resolvePaper() turns that into what the renderer needs: shader values for the leaves, the colours of the page
// block and its edges, the thickness of a leaf, and how a leaf of it moves when it turns.

import * as THREE from 'three';

// The paper Folio has always had: these are its exact values, and Book wove's defaults reproduce them.
const BASE = { tint: '#e9e8e4', block: '#edece7', strongThrough: 0.24, transmit: 0.34, roughness: 0.86, caliper: 164 };
// how strongly a sheet's relief shows at tooth 1: a full tilt of its fibres (4.2 standard deviations)
const RELIEF = 0.533;

/**
 * The types, calibrated from measurements (docs/ANALYSIS.md §18). gsm: default weight; bulk: cm³/g (caliper µm =
 * gsm × bulk); opacity at the default weight; E, m: how stiff it is for its thickness and how heavy, against book wove, when
 * it turns; tint: the sheet's colour,
 * from CIELAB paper whites relative to book wove; tooth: its relief (from roughness: coated ≈ 1 µm PPS, newsprint
 * ≈ 3 µm, book wove at the rough uncoated end), and surface: where that falls on the Surface slider's log scale;
 * roughness: from 75° gloss (uncoated ≈ 6 GU, matte coated ≈ 38, gloss ≈ 65), and sheen: where that falls on
 * the Sheen slider; lignin: how fast it tones with age.
 */
export const PAPER_TYPES = {
  wove: { label: 'Book wove', note: 'Uncoated book paper, cream, with fine fibre streaks along the grain: the paper Folio has always had.', gsm: 100, range: [70, 130], bulk: 1.64, opacity: 0.95, E: 1, m: 1, tint: '#e9e8e4', shade: 0.5, surface: 0.7233, tooth: 0.3, cockle: 0.04, roughness: 0.86, sheen: 0.1446, ink: [0.013, 0.5, 0.004, 0.021, 0.14, 0.6, 0.2], lignin: 0.45 },
  bright: { label: 'Bright', note: 'Calendered offset paper of short hardwood fibres and filler: bright, smooth and even.', gsm: 90, range: [70, 120], bulk: 1.2, opacity: 0.96, E: 1.1, m: 1.125, tint: '#eff2f6', shade: 0.12, surface: 0.5876, tooth: 0.152, cockle: 0.035, roughness: 0.84, sheen: 0.1687, ink: [0.012, 0.5, 0.0025, 0.022, 0.06, 0.45, 0.35], lignin: 0.3 },
  antique: { label: 'Antique', note: 'Uncalendered and high-bulk, with longer fibres and a felt’s hills and valleys: toothy and natural, a thick book light in the hand.', gsm: 70, range: [50, 100], bulk: 2.23, opacity: 0.92, E: 0.8, m: 0.75, tint: '#ede4d3', shade: 0.7, surface: 0.7975, tooth: 0.435, cockle: 0.045, roughness: 0.89, sheen: 0.1084, ink: [0.018, 0.65, 0.006, 0.032, 0.35, 0.9, 0.12], lignin: 0.55 },
  laid: { label: 'Laid', note: 'Mould-made cotton rag: long fibres lying every which way, cloudy formation, laid and chain lines (clearest in light through a lifted page) and a deckled fore-edge.', gsm: 90, range: [70, 120], bulk: 1.5, opacity: 0.955, E: 1.2, m: 1.125, tint: '#f1e7d3', shade: 0.75, surface: 0.7852, tooth: 0.409, cockle: 0.05, roughness: 0.88, sheen: 0.1205, ink: [0.016, 0.65, 0.0055, 0.03, 0.3, 0.8, 0.12], lignin: 0.15, laid: 1, deckle: 1 },
  bible: { label: 'Bible', note: 'Very thin, filled and calendered: fine, smooth and supple, with a little sheen; the other side shows through more. Gilt edges.', gsm: 36, range: [28, 50], bulk: 1.15, opacity: 0.88, E: 1, m: 0.45, tint: '#eff0f2', shade: 0.2, surface: 0.5966, tooth: 0.159, cockle: 0.06, roughness: 0.79, sheen: 0.2289, ink: [0.011, 0.5, 0.0025, 0.024, 0.08, 0.5, 0.3], lignin: 0.3, edge: 'gilt' },
  news: { label: 'Newsprint', note: 'Groundwood and recycled pulp: short fibre fragments and fines, dark shives and ink flecks, cloudy and grey; it browns fastest of all.', gsm: 45, range: [40, 60], bulk: 1.8, opacity: 0.94, E: 0.7, m: 0.5625, tint: '#d8d7d3', shade: 0.55, surface: 0.7405, tooth: 0.327, cockle: 0.06, roughness: 0.88, sheen: 0.1205, ink: [0.018, 0.7, 0.007, 0.06, 0.28, 0.9, 0.08], lignin: 1 },
  coated: { label: 'Coated', note: 'A pigment coating hides the fibres: bright and smooth, a coating’s fine peel, silk sheen (Sheen goes from matte to gloss).', gsm: 115, range: [90, 170], bulk: 0.85, opacity: 0.975, E: 1.6, m: 1.4375, tint: '#f0f2f5', shade: 0.1, surface: 0.4357, tooth: 0.071, cockle: 0.025, roughness: 0.57, sheen: 0.494, ink: [0.008, 0.35, 0.001, 0.012, 0, 0.2, 0.8], lignin: 0.25, glossMottle: 0.6, shine: 1 },
};

/**
 * What a book set in an old manner is written on (js/type/styles.js), built in Blender from what it is made of
 * (tools/blender/skins.py): besides its relief it has a picture of its own colour, which differs from place to place.
 * turned: the back is the lower of two crossed layers (papyrus); flesh: how much plainer a skin is on its inner side;
 * metal: it is dark, and what is on it is gold; bare: nothing shows through from the back.
 */
const SKINS = {
  papyrus: { label: 'Papyrus', gsm: 170, range: [120, 220], bulk: 1.5, opacity: 0.95, E: 0.7, m: 1.7, cockle: 0.1, roughness: 0.9, ink: [0.016, 0.5, 0.006, 0.03, 0.3, 0.8, 0.12], lignin: 0.8, turned: 1 },
  parchment: { label: 'Parchment', gsm: 200, range: [120, 300], bulk: 0.95, opacity: 0.955, E: 1.3, m: 2, cockle: 0.16, roughness: 0.74, ink: [0.02, 0.6, 0.003, 0.03, 0.1, 0.7, 0.25], lignin: 0.2, flesh: 0.6 },
  bamboo: { label: 'Bamboo paper', gsm: 38, range: [25, 60], bulk: 1.95, opacity: 0.86, E: 0.7, m: 0.45, cockle: 0.05, roughness: 0.9, ink: [0.014, 0.55, 0.007, 0.025, 0.2, 0.8, 0.1], lignin: 0.5 },
  letter: { label: 'Letter paper', gsm: 85, range: [60, 120], bulk: 1.45, opacity: 0.95, E: 1.2, m: 1.05, cockle: 0.05, roughness: 0.82, ink: [0.013, 0.55, 0.005, 0.03, 0.2, 0.75, 0.15], lignin: 0.15 },
  indigo: { label: 'Indigo paper', gsm: 90, range: [60, 140], bulk: 1.5, opacity: 0.998, E: 1.1, m: 1.1, cockle: 0.03, roughness: 0.6, ink: [0.008, 0.2, 0.002, 0.01, 0.2, 0.5, 0.2], lignin: 0.1, metal: 1, bare: 1 },
};
for (const k in SKINS) Object.assign(SKINS[k], { skin: true, shade: 0.5, surface: 0.7, sheen: 0.15, tooth: 0.4, tint: '#c8b58f' });

/**
 * How ink got into each of them: `soak`, how deep its pigment goes (g/m² of the sheet; newsprint's 5–9 is measured, the others
 * are set between it and coated paper's none) and how much of the paper's whiteness its oil takes (newsprint's 13–17 %
 * is measured); `press`: how deep type is pressed in (cm), on the papers meant for it; `gain`: how far ink goes past the
 * edge of a letter (cm: from type a fiftieth of a millimetre, by offset a third of that), and how much letters differ.
 */
const PRINTED = {
  wove: { soak: [2, 0.02], gain: [0.0008, 0.35] },
  bright: { soak: [1.5, 0.02], gain: [0.0006, 0.2] },
  antique: { soak: [3, 0.03], press: 0.005, gain: [0.002, 1] },
  laid: { soak: [3, 0.03], press: 0.005, gain: [0.002, 1] },
  bible: { soak: [1, 0.02], gain: [0.0008, 0.3] },
  news: { soak: [7, 0.15], gain: [0.0015, 0.6] },
  coated: { soak: [0, 0], gain: [0.0003, 0.1] },
  // (written with a pen or a brush; bamboo paper was printed on from a rubbed block)
  papyrus: { soak: [4, 0], gain: [0.001, 0.5] },
  parchment: { soak: [0, 0], gain: [0.0005, 0.3] },
  bamboo: { soak: [5, 0], gain: [0.0014, 0.6] },
  letter: { soak: [2, 0], gain: [0.0008, 0.3] },
  indigo: { soak: [0, 0], gain: [0, 0] },
};
// the light a thick pile of each gives back
const PILE = { wove: 0.8, bright: 0.87, antique: 0.76, laid: 0.78, bible: 0.84, news: 0.6, coated: 0.86, papyrus: 0.5, parchment: 0.72, bamboo: 0.66, letter: 0.76, indigo: 0.05 };

/** What a sheet of scattering power `sw` gives back over black, against a thick pile of it (Kubelka and Munk). */
function overBlack(pile, sw) {
  const e = Math.exp(Math.min(60, sw * (1 / pile - pile)));
  return (e - 1) / (e - pile * pile);
}
/** … and the scattering power that makes it as opaque as `opacity`. */
function scattering(pile, opacity) {
  // (overBlack solved for sw)
  return Math.log((1 - opacity * pile * pile) / (1 - opacity)) / (1 / pile - pile);
}
/**
 * How opaque a type is at a weight, and how much a black print on the far side takes from the near one: more through
 * a thin sheet, and more again where the ink has sunk into it (Larsson and Trollsås 1973; docs/ANALYSIS.md §49).
 */
export function seenThrough(type, gsm) {
  const T = PAPER_TYPES[type];
  const [deep, oil] = PRINTED[type].soak;
  const sw = (scattering(PILE[type], T.opacity) * gsm) / T.gsm;
  return { opacity: overBlack(PILE[type], sw), dark: 1 - overBlack(PILE[type], sw * Math.max(0.1, 1 - deep / gsm) * (1 - oil)) };
}
const WOVE_DARK = 0.0549; // book wove's, at its own weight

/**
 * Was a book printed from type (its letters pressed in, standing out on the back), or by offset, which leaves the paper flat?
 * A scan on toned paper is an old book, unless its title says it's from after 1960.
 */
export function fromType(meta) {
  if (!meta || !meta.pageTone || !scanYellow(meta.pageTone)) return false;
  const years = `${meta.title || ''} ${meta.fileName || ''}`.match(/\b(1[4-9]\d\d|20\d\d)\b/g);
  return !years || Math.min(...years.map(Number)) <= 1960;
}

/** What the mill measured on each sheet (tools/textures/paper.py pack): what a full picture's value is worth, in um of height (near, far) and in share of the mass (cloud); how steep the relief is, one standard deviation (slopeNear, slopeFar). */
const SHEETS = {
  wove: { near: 31.71, far: 24.66, cloud: 0.615, slopeNear: 0.0399, slopeFar: 0.0038, flecks: false },
  bright: { near: 9.57, far: 5.12, cloud: 0.513, slopeNear: 0.0129, slopeFar: 0.0008, flecks: false },
  antique: { near: 65.29, far: 85.39, cloud: 0.795, slopeNear: 0.074, slopeFar: 0.0123, flecks: true },
  laid: { near: 60.34, far: 76.48, cloud: 1.217, slopeNear: 0.067, slopeFar: 0.0092, flecks: true },
  bible: { near: 9.98, far: 2.82, cloud: 0.607, slopeNear: 0.0139, slopeFar: 0.0005, flecks: false },
  news: { near: 32.57, far: 18.11, cloud: 0.984, slopeNear: 0.0461, slopeFar: 0.0027, flecks: true },
  coated: { near: 3.25, far: 1.83, cloud: 0.475, slopeNear: 0.0036, slopeFar: 0.0003, flecks: false },
};
// (and what Blender's were: as above, with the mean colour of each, tools/blender/skins_pack.py)
const SKIN_SHEETS = {
  papyrus: { near: 13.59, far: 203.24, cloud: 0.8, slopeNear: 0.0169, slopeFar: 0.0895, flecks: false, mean: '#b29976' },
  parchment: { near: 8.47, far: 75.53, cloud: 0.658, slopeNear: 0.0116, slopeFar: 0.0127, flecks: false, mean: '#d9d0bf' },
  bamboo: { near: 27.9, far: 23.3, cloud: 0.208, slopeNear: 0.039, slopeFar: 0.0079, flecks: false, mean: '#ceba99' },
  letter: { near: 25.21, far: 61.5, cloud: 0.172, slopeNear: 0.0351, slopeFar: 0.0057, flecks: false, mean: '#d9cfbe' },
  indigo: { near: 24.44, far: 8.75, cloud: 0.0, slopeNear: 0.0345, slopeFar: 0.0023, flecks: false, mean: '#2c385e' },
};
for (const k in SKIN_SHEETS) {
  SHEETS[k] = SKIN_SHEETS[k];
  SKINS[k].tint = SKIN_SHEETS[k].mean;
  SKINS[k].tooth = (4.2 * SHEETS[k].slopeNear) / RELIEF;
}
Object.assign(PAPER_TYPES, SKINS);
export const reliefOf = (type) => SHEETS[type] || SHEETS.wove;
export const PAPER_ORDER = ['wove', 'bright', 'antique', 'laid', 'bible', 'news', 'coated'];

// the ends of the sliders
export const GSM_RANGE = [20, 300];
const WHITE = new THREE.Color('#f8f9fb'); // brilliant, a touch cool (optical brighteners)
const IVORY = new THREE.Color('#c8ab7e'); // deep buff

// ------------------------------------------------------------------ the library's paper
const LS_KEY = 'folio.paper.v1';
const WEAR_KEY = 'folio.wearLiving';
const STRONG_KEY = 'folio.throughStrong';

/** The library's paper: { type, gsm?, surface?, shade?, age?, wear? } (missing values: the type's defaults). */
export function loadLibraryPaper() {
  try {
    const v = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (v && PAPER_TYPES[v.type]) return v;
  } catch {
    /* default */
  }
  return { type: 'wove' };
}
export function saveLibraryPaper(p) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(p));
  } catch {
    /* not remembered */
  }
}
function loadSwitch(key) {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}
function saveSwitch(key, on) {
  try {
    localStorage.setItem(key, on ? '1' : '0');
  } catch {
    /* not remembered */
  }
}
/** "Books wear as you read them" (finger soil on the leaves you turned, a little more wear the more you read). */
export const loadLivingWear = () => loadSwitch(WEAR_KEY);
export const saveLivingWear = (on) => saveSwitch(WEAR_KEY, on);
/** The other side's print shows about four times as strongly as through a real sheet. */
export const loadStrongThrough = () => loadSwitch(STRONG_KEY);
export const saveStrongThrough = (on) => saveSwitch(STRONG_KEY, on);

// Two papers used to be lighter for their thickness (cm³/g). A weight saved then is carried over so that the sheet, and
// with it the book, stays as thick as it was. (Settings saved since say v: 2.)
const WAS = { wove: 2.05, antique: 2.6 };

/** A paper's settings with every value filled in from its type. */
export function fullSettings(p) {
  const T = PAPER_TYPES[p && p.type] || PAPER_TYPES.wove;
  const type = PAPER_TYPES[p && p.type] ? p.type : 'wove';
  let gsm = num(p && p.gsm, T.gsm);
  if (p && p.gsm && !p.v && WAS[type]) gsm = Math.round((gsm * WAS[type]) / T.bulk);
  return {
    v: 2,
    type,
    gsm: clamp(gsm, GSM_RANGE[0], GSM_RANGE[1]),
    surface: clamp(num(p && p.surface, T.surface), 0, 1),
    sheen: clamp(num(p && p.sheen, T.sheen), 0, 1),
    shade: clamp(num(p && p.shade, T.shade), 0, 1),
    age: clamp(num(p && p.age, 0), 0, 1),
    wear: clamp(num(p && p.wear, 0), 0, 1),
  };
}

/**
 * A slider's value, with three anchors: its two ends and the type's own setting (exactly the type's value there).
 * `log`: interpolate the value logarithmically (for strengths, which feel even in ratios).
 */
function anchored(v, preset, lo, mid, hi, log = false) {
  const f = (a, b, t) => (log ? a * Math.pow(b / a, t) : a + (b - a) * t);
  if (v === preset) return mid;
  if (v < preset) return f(lo, mid, preset > 0 ? v / preset : 1);
  return f(mid, hi, preset < 1 ? (v - preset) / (1 - preset) : 0);
}

// ------------------------------------------------------------------ physics → rendering
/**
 * Everything the renderer needs for a paper. `scanTone`: the measured colour of a scanned page's own paper
 * ('#rrggbb'), so a scan isn't tinted and toned on top of the paper it already shows. `lived`: wear from real
 * reading (0…1), when that option is on. `type`: it was printed from type (fromType). `strong`: the other side's
 * print shows more than it would, when that option is on.
 */
export function resolvePaper(p, { scanTone = null, lived = 0, type = false, strong = false } = {}) {
  const s = fullSettings(p);
  const T = PAPER_TYPES[s.type];
  const isBase = s.type === 'wove' && s.gsm === T.gsm && s.surface === T.surface && s.sheen === T.sheen && s.shade === T.shade;

  // thickness, opacity
  const caliper = s.gsm * T.bulk; // µm
  const seen = seenThrough(s.type, s.gsm);
  const opacity = clamp(seen.opacity, 0.5, 0.998);
  const thin = (1 - opacity) / 0.05; // 1 for book wove
  const wear = Math.max(s.wear, lived);
  const m = reliefOf(s.type);
  const tooth = anchored(s.surface, T.surface, 0.008, T.tooth, 1.2, true);
  // How a leaf of it moves (turning.js), against book wove's: from its stiffness (∝ E·t³) and its weight.
  //   flex: how much it curls (supple leaves more; use softens them);
  //   sag:  weight over stiffness, cube-rooted (the elastogravity length): how far a free edge droops;
  //   airy: lightness: how much the air holds it (it floats down slower, trails further, flutters);
  //   ring: stiffness over weight: how quickly its edge springs back.
  // So Bible paper floats and droops, coated paper falls heavy and fast, a card turns stiffly.
  const stiff = T.E * Math.pow(caliper / BASE.caliper, 3);
  const mass = (T.m * s.gsm) / T.gsm;
  const soft = stiff / (1 + 0.6 * wear);
  const flex = clamp(Math.pow(stiff, -0.18), 0.5, 2.0) * (1 + 0.35 * wear);
  const phys = {
    sag: clamp(Math.pow(mass / soft, 1 / 3), 0.4, 3),
    airy: clamp(1 / mass, 0.3, 2.5),
    ring: clamp(Math.pow(soft / mass, 0.15), 0.5, 1.6),
  };

  // Type presses its letters in, and through: less through a thick sheet. A book that was printed and bound long ago has
  // been pressed flat again since, a little.
  const press = PRINTED[s.type].press || (type ? 0.003 : 0);
  const stands = press * clamp(0.6 * Math.pow(150 / caliper, 0.7), 0.2, 0.9);

  // colour: the type's tint, moved toward white or ivory by the shade setting
  const tint = new THREE.Color(T.tint);
  const d = s.shade - T.shade;
  if (d < 0) tint.lerp(WHITE, -d / Math.max(0.01, T.shade));
  else if (d > 0) tint.lerp(IVORY, d / Math.max(0.01, 1 - T.shade));
  // a scan brings its own paper: tint it barely, and tone it only as far as it isn't toned already
  const scan = scanTone ? scanYellow(scanTone) : null;
  if (scan) tint.lerp(new THREE.Color('#f1f1ef'), 0.85);
  // age: groundwood tones early, rag late; every paper is fully browned at the slider's end
  const old = scan ? 1 - 0.6 * scan.k : 1;
  const tone = Math.pow(s.age, 1 + 0.9 * (1 - T.lignin)) * old;
  // (the whole sheet a little; what comes in from its edges is worked out for every leaf: years.js)
  const toned = tint.clone().multiply(new THREE.Color(Math.exp(-0.03 * tone), Math.exp(-0.1 * tone), Math.exp(-0.29 * tone)));
  // the colour a page shows: the paper, times a scan's own paper (a born-digital page is white)
  const face = toned.clone();
  if (scan) face.multiply(new THREE.Color(scanTone));

  return {
    settings: s,
    type: s.type,
    isBase,
    caliper,
    calRel: caliper / BASE.caliper,
    opacity,
    flex,
    phys,
    // the leaves' shader
    tint: toned,
    // as much as a real sheet lets through; or, if wanted, about four times that, every paper in its place among the others
    showThrough: T.bare ? 0 : strong ? Math.min(0.85, BASE.strongThrough * Math.pow(seen.dark / WOVE_DARK, 0.6)) : seen.dark,
    // light spreads half as far sideways as the sheet is thick; the sides of a scan lie as they were scanned
    through: [0.45e-4 * caliper, stands, scan ? 0 : PRINTED[s.type].press ? 0.1 : 0.055],
    transmit: T.bare ? 0.02 : Math.min(0.85, BASE.transmit * Math.pow(thin, 0.4)),
    // surface: from all but glass to four times Folio's own relief, through the type's own
    relief: RELIEF * tooth,
    // the broader relief (rougher papers have more of it; a skin's is as it is)
    swell: T.skin ? 4.2 * m.slopeFar * (tooth / T.tooth) : 0.9 * RELIEF * tooth * Math.sqrt(m.slopeFar / m.slopeNear),
    cloud: 1.1 * m.cloud, // (what gets through a sheet falls a little faster than it gets thicker)
    grainK: 0.05 * Math.min(1.6, tooth / 0.3),
    inkK: Math.min(0.9, (0.45 * tooth) / 0.3), // the rougher the paper, the less ink its pits take
    print: [...T.ink.slice(0, 3).map((v) => (scan ? v * (1 - scan.k) : v)), press], // (a scan shows its own print)
    ink: T.ink.slice(3).map((v) => (scan ? v * (1 - scan.k) : v)),
    cockleK: T.cockle * (1 + 2.0 * wear + 0.4 * s.age), // handled pages go wavy
    roughness: anchored(s.sheen, T.sheen, 0.98, T.roughness, 0.15), // sheen: bone-dry matte … gloss
    ageTone: tone, // how far it has browned (years.js)
    foxK: Math.pow(s.age, 1.2 + 0.6 * (1 - T.lignin)) * old, // spots: damp and impurities, sooner in cheap pulp
    wear,
    worn: Math.pow(wear, 0.45), // its binding (which shows it sooner than the leaves)
    skin: T.skin ? [1, T.turned || 0, T.flesh || 0, T.metal || 0] : null,
    skinMean: T.tint,
    laidK: T.laid || 0,
    deckle: T.deckle || 0,
    // how its type comes off the press (press.js); a scan's already did
    press: scan ? null : { key: PRINTED[s.type].gain.join('_'), spread: PRINTED[s.type].gain[0], uneven: PRINTED[s.type].gain[1] },
    // the page block (stacks, and its edges on the shelf): its own grey-beige, carried along with the colour the
    // pages show, a scan's yellowed paper included (it stood on a white block before)
    block: new THREE.Color(BASE.block).multiply(ratio(face, BASE.tint)),
    edgeColor: ratio(face, BASE.tint), // the block's edges: the pages' colour (browned and greyed further by years.js)
    edge: T.edge || 'plain',
    glossMottle: T.glossMottle || 0,
    shine: T.shine || 0, // RetainPDF: its pictures shine
    // a scan's own paper (linear), divided out of what shows through from the other side
    pagePaper: scan ? new THREE.Color(scanTone) : new THREE.Color(1, 1, 1),
  };
}

/** How yellow a scan's own paper is: { k: 0 … 1 }. */
function scanYellow(hex) {
  const c = new THREE.Color(hex);
  const lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  const warm = c.r - c.b; // toned paper is warm: blue goes first
  if (lum > 0.95 && warm < 0.03) return null; // a white page: not a scan (or a clean one)
  return { k: clamp(warm / 0.12, 0, 1) };
}

/** a / b per channel, as a colour (used to carry the pages' colour over to the page block). */
function ratio(a, bHex) {
  const b = new THREE.Color(bHex);
  return new THREE.Color(a.r / b.r, a.g / b.g, a.b / b.b);
}

/** Set the leaves' shader to a paper (shared uniforms, bookmats.js). */
export function applyPaper(u, r, pageW, pageH) {
  u.paperTint.value.copy(r.tint);
  u.showThrough.value = r.showThrough;
  u.transmit.value = r.transmit;
  u.reliefK.value.set(r.relief, r.swell);
  u.cloudK.value = r.cloud;
  u.grainK.value = r.grainK;
  u.inkK.value = r.inkK;
  u.printK.value.fromArray(r.print);
  u.throughK.value.fromArray(r.through);
  u.inkBlack.value.fromArray(r.ink);
  u.laidK.value = r.laidK;
  u.pageSize.value.set(pageW, pageH);
  u.pagePaper.value.copy(r.pagePaper);
  u.glossMottle.value = r.glossMottle;
  u.shineK.value = r.shine;
  u.paperRough.value = r.roughness;
  u.skinK.value.fromArray(r.skin || [0, 0, 0, 0]);
  u.skinMean.value.set(r.skinMean);
}

/** Weight label: "80 gsm · 0.16 mm · 95 % opaque". */
export function describeWeight(r) {
  return `${Math.round(r.settings.gsm)} gsm · ${(r.caliper / 1000).toFixed(2)} mm · ${Math.round(r.opacity * 100)} % opaque`;
}

function num(v, d) {
  return typeof v === 'number' && Number.isFinite(v) ? v : d;
}
function clamp(x, a, b) {
  return Math.min(b, Math.max(a, x));
}
