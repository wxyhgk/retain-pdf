import { type ForwardRefExoticComponent, type ReactElement, type RefAttributes, type SVGProps } from "react";
/** 和原来 lucide 的调用写法兼容；strokeWidth 收下但不起作用（线宽画死在图形里）。 */
export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
    size?: number | string;
};
export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;
export declare const line: (d: string, width: number) => ReactElement;
/** 框。 */
export declare const frame: (d: string) => ReactElement;
/** 主角，粗的。 */
export declare const bold: (d: string, width?: number) => ReactElement;
/** 实心的；里面套的形状是挖空。 */
export declare const solid: (d: string) => ReactElement;
export declare function icon(...parts: ReactElement[]): Icon;
