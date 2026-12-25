/** lefts：这一页每段字的左边；at：选中的字从哪儿开始；width：页宽。返回它所在那一栏的左边，和它是不是最左边那一栏；看不出来是 null。 */
export declare function textColumn(lefts: readonly number[], at: number, width: number): {
    left: number;
    first: boolean;
} | null;
//# sourceMappingURL=text-column.d.ts.map