// 演示模式没有订阅服务：和没配中转地址的后端一样回 available: false，设置里就不出这一项。
import type { SubscriptionView } from "@retainpdf/contracts/subscription";

const UNAVAILABLE: SubscriptionView = Object.freeze({
  available: false,
  activated: false,
  device_name: "",
  activated_at: null,
  account: null,
  error: null,
});

export async function fetchSubscription(): Promise<SubscriptionView> {
  return UNAVAILABLE;
}

export async function activateSubscription(): Promise<SubscriptionView> {
  throw new Error("演示模式不能激活订阅。");
}

export async function deactivateSubscription(): Promise<SubscriptionView> {
  return UNAVAILABLE;
}
