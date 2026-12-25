// RetainPDF 新加：封面烫金用的 Folio Serif（出自 GFS Didot，OFL，许可在 assets/fonts/）。只有画封面的画布用它，合上书要用时才下载。
let asked = null;
/** 字体好了（没下载到也算好了，用系统里的衬线体）。 */
export function folioFonts() {
  asked ??= (async () => {
    const files = await Promise.all([import('./assets/fonts/folio-serif.woff2'), import('./assets/fonts/folio-serif-italic.woff2')]);
    await Promise.all(files.map(async (file, i) => document.fonts.add(await new FontFace('Folio Serif', `url(${file.default})`, { style: i ? 'italic' : 'normal' }).load())));
  })().catch((error) => console.warn('[reader] 书本：封面的字体没下载到', error));
  return asked;
}
