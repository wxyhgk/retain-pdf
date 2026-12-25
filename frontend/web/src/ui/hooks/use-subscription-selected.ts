// 设置里选的是不是「RetainPDF 订阅」；设置一保存（retainpdf:credentials-changed）就重读。
import { useSyncExternalStore } from "react";
import { isSubscriptionSelected } from "@/platform/config/subscription.js";
import { CREDENTIALS_CHANGED_EVENT } from "@/platform/contracts/credentials-contract.js";

function subscribe(onChange: () => void) {
  document.addEventListener(CREDENTIALS_CHANGED_EVENT, onChange);
  return () => document.removeEventListener(CREDENTIALS_CHANGED_EVENT, onChange);
}

export function useSubscriptionSelected(): boolean {
  return useSyncExternalStore(subscribe, isSubscriptionSelected, () => false);
}
