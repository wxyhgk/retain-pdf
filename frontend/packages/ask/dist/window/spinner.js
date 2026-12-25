import { jsx as _jsx } from "react/jsx-runtime";
import { LoadingIcon } from "@retainpdf/icons";
export function AskSpinner({ size = 12 }) {
    return _jsx(LoadingIcon, { size: size, className: "ask-spin", "aria-hidden": true });
}
