// RetainPDF 改：图片由打包器带进「书本」这一块里（只在打开书本时下载），没搬的那几张返回空。
import wove from './assets/wove.webp';
import edges from './assets/edges.webp';
import cloth from './assets/cloth.webp';

const FILES = { 'assets/paper/wove.webp': wove, 'assets/book/edges.webp': edges, 'assets/bindings/cloth.webp': cloth };
export const folioAsset = (path) => FILES[path] || '';
