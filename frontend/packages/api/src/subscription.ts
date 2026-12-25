// RetainPDF 订阅（按页卖翻译）在这台设备上的账号：查状态和剩余页额度、用邀请码激活、解绑
// （GET/DELETE /api/v1/subscription、POST /api/v1/subscription/activate）。契约 subscription.v1。
import type { SubscriptionView } from "@retainpdf/contracts/subscription";
import * as client from "./generated/subscription.js";
import { attachErrorDetails, subscriptionRefusedErrorFromPayload, type HttpError } from "./http.js";
import { failWithDetails } from "./request.js";

export type { SubscriptionAccount, SubscriptionProblem, SubscriptionView } from "@retainpdf/contracts/subscription";

/** 只有激活会遇到的几种（其余和提交任务一样，见 SUBSCRIPTION_REFUSED_MESSAGES）。 */
const ACTIVATE_MESSAGES: Readonly<Record<string, string>> = Object.freeze({
  invalid_invite: "邀请码不对。",
  invite_already_bound: "邀请码已经绑在别的设备上。",
  subscription_already_activated: "这台设备已经激活过，换邀请码请先解绑。",
});

function activateError(status: number, payload: any): Error {
  const reason = `${payload?.error?.details?.reason || ""}`;
  if (Object.hasOwn(ACTIVATE_MESSAGES, reason)) {
    return Object.assign(attachErrorDetails(new Error(ACTIVATE_MESSAGES[reason]) as HttpError, payload), { status });
  }
  return subscriptionRefusedErrorFromPayload(status, payload) ?? failWithDetails("激活失败，请稍后重试。")(status, payload);
}

/** 激活过的话后端会去查一次额度；查不到也是 200，原因在 error。 */
export function fetchSubscription(apiPrefix?: string): Promise<SubscriptionView> {
  return client.getSubscription(apiPrefix, {}, { onError: failWithDetails("读取订阅失败，请稍后重试。") });
}

/** 邀请码只放在这一次请求里，不存、不打印。失败可以直接再试。 */
export function activateSubscription(apiPrefix: string | undefined, inviteCode: string): Promise<SubscriptionView> {
  return client.activateSubscription(apiPrefix, { body: { invite_code: inviteCode } }, { onError: activateError });
}

/** 删掉这台电脑上存的设备令牌；同一台电脑用同一个邀请码随时能再激活。 */
export function deactivateSubscription(apiPrefix?: string): Promise<SubscriptionView> {
  return client.deactivateSubscription(apiPrefix, {}, { onError: failWithDetails("解绑失败，请稍后重试。") });
}
