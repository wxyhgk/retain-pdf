import { type ForwardRefExoticComponent, type RefAttributes, type SVGProps } from "react";
import type { LucideIcon } from "lucide-react";
export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
    size?: number | string;
};
export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;
export declare function thin(Drawing: LucideIcon, filled?: boolean): Icon;
