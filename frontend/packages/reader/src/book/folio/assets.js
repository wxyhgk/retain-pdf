// RetainPDF 改：图片由打包器带进「书本」这一块里（只在打开书本时下载），没搬的那几张返回空。
import wove from './assets/wove.webp';
import edges from './assets/edges.webp';
import cloth from './assets/cloth.webp';

const FILES = { 'assets/paper/wove.webp': wove, 'assets/book/edges.webp': edges, 'assets/bindings/cloth.webp': cloth };
// 别的纸各自一块，选了才下载（每张半兆多）：返回 Promise，papermaps.js 等它。
const LATER = {
  'assets/paper/bright.webp': () => import('./assets/bright.webp'),
  'assets/paper/antique.webp': () => import('./assets/antique.webp'),
  'assets/paper/coated.webp': () => import('./assets/coated.webp'),
  'assets/light/sun.webp': () => import('./assets/sun.webp'),
  'assets/light/rain.webp': () => import('./assets/rain.webp'),
  'assets/light/candle-table.webp': () => import('./assets/candle-table.webp'),
  'assets/light/oil-table.webp': () => import('./assets/oil-table.webp'),
};
export const folioAsset = (path) => FILES[path] || LATER[path]?.().then((file) => file.default) || '';
