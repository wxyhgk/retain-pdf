// 一张封面怎么写。单位都是厘米，原点在封面左上角，y 往下；封面大小随书变（窄的论文、宽的讲义），画的时候按 W、H、k 摆。
// 画布上只有三样东西：烫金（foil）、空压的凹纹（blind，不上色、比布深一点）、贴上去的皮签（label）。
// 它们叠在一起是相加的；要在金底上镂空，用 clear。

/** 书名放在哪一块里：在框里自己选字号、自己断行。 */
export type TitlePlace = {
  x: number;
  y: number;
  w: number;
  h: number;
  /** 靠上还是居中；没写是居中。 */
  top?: boolean;
  /** 靠左；没写是左右居中。 */
  left?: boolean;
  /** 竖着写（题签）：中文从上往下，西文整行转过来。框要窄而高。 */
  upright?: boolean;
  /** 最大的字号（厘米），没写是 1.4k。 */
  most?: number;
};

export type CoverPen = {
  /** 画布，已经按厘米放大好；线宽、坐标都写厘米。 */
  x: CanvasRenderingContext2D;
  W: number;
  H: number;
  /** 大小的比例：15.5 × 22 厘米的书是 1。线宽、花饰的大小乘它。 */
  k: number;
  /** 接下来画的（填和描）是烫金、凹纹、皮签。 */
  foil: () => void;
  blind: () => void;
  label: () => void;
  /** 在里面画的都变成镂空（把底下的金、纹、签都挖掉）。 */
  clear: (draw: () => void) => void;
};

export type Cover = {
  /** 英文短名，不重复。 */
  key: string;
  /** 中文名：「缠枝莲」「回纹开光」。 */
  name: string;
  /** 布的颜色，#rrggbb。深色，金才压得住。 */
  cloth: string;
  /** 金的颜色，没写是 #d9ab5f。要让光照出金属的样子：红 > 1.2 × 绿，绿 > 1.5 × 蓝（线性值）。 */
  foil?: string;
  /** 皮签的颜色；用了 label 才要写。 */
  label?: string;
  title: (size: { W: number; H: number; k: number }) => TitlePlace;
  draw: (pen: CoverPen) => void;
};
