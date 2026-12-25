// 所有图标共用的一层：lucide 的细线图标，线宽默认 1.75（尺寸档里也写着）。给了 filled 的是实心，表示「加过了」。
import { forwardRef, type ForwardRefExoticComponent, type RefAttributes, type SVGProps } from "react";
import type { LucideIcon } from "lucide-react";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & { size?: number | string };
export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;

export function thin(Drawing: LucideIcon, filled = false): Icon {
  return forwardRef<SVGSVGElement, IconProps>(function ThinIcon(props, ref) {
    return <Drawing ref={ref} strokeWidth={1.75} fill={filled ? "currentColor" : "none"} {...props} />;
  });
}
