/** 一头落在公式里，就把整个公式算进来（切一半的公式读不回 TeX）。 */
export declare function wholeFormulas(range: Range): Range;
/** 公式换成 $…$（单独一行的用 display 写），角标拿掉。改的是抄下来的那份。 */
export declare function plainFormulas(box: Element, drop: string, display?: (tex: string) => string): void;
/** 选区里有公式或角标才收拾；没有给 null，照浏览器的。 */
export declare function copyOf(range: Range, drop: string): {
    text: string;
    html: string;
} | null;
/** 复制事件里用：收拾过就写进剪贴板、返回 true；没有公式和角标的返回 false，照浏览器的。 */
export declare function copyClean(range: Range, clipboard: DataTransfer, drop: string): boolean;
//# sourceMappingURL=clean-copy.d.ts.map