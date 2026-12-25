import type { SubscriptionView } from "@retainpdf/contracts/subscription";
export type { SubscriptionAccount, SubscriptionProblem, SubscriptionView } from "@retainpdf/contracts/subscription";
/** 激活过的话后端会去查一次额度；查不到也是 200，原因在 error。 */
export declare function fetchSubscription(apiPrefix?: string): Promise<SubscriptionView>;
/** 邀请码只放在这一次请求里，不存、不打印。失败可以直接再试。 */
export declare function activateSubscription(apiPrefix: string | undefined, inviteCode: string): Promise<SubscriptionView>;
/** 删掉这台电脑上存的设备令牌；同一台电脑用同一个邀请码随时能再激活。 */
export declare function deactivateSubscription(apiPrefix?: string): Promise<SubscriptionView>;
