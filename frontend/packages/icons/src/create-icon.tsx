// 所有图标共用的外框和几种笔画。24 的格子，线端切平、拐角是尖的。
import { forwardRef, type ForwardRefExoticComponent, type ReactElement, type RefAttributes, type SVGProps } from "react";

/** 和原来 lucide 的调用写法兼容；strokeWidth 收下但不起作用（线宽画死在图形里）。 */
export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & { size?: number | string };
export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;

export const line = (d: string, width: number): ReactElement => <path d={d} fill="none" stroke="currentColor" strokeWidth={width} />;
/** 框。 */
export const frame = (d: string): ReactElement => line(d, 1.6);
/** 主角，粗的。 */
export const bold = (d: string, width = 2): ReactElement => line(d, width);
/** 实心的；里面套的形状是挖空。 */
export const solid = (d: string): ReactElement => <path d={d} fill="currentColor" fillRule="evenodd" />;

export function icon(...parts: ReactElement[]): Icon {
  return forwardRef<SVGSVGElement, IconProps>(function RetainIcon({ size = 24, strokeWidth: _drawnIn, ...props }, ref) {
    return (
      <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
        {parts.map((part, index) => <g key={index}>{part}</g>)}
      </svg>
    );
  });
}
