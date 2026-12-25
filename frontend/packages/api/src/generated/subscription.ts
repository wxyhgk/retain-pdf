// 生成文件，不要手改。来源：contracts/subscription.v1.schema.json 的 endpoints。
// 重新生成：npm --prefix frontend/packages/api run generate:client

import type {
  ActivateSubscriptionInput,
  SubscriptionView,
} from "@retainpdf/contracts/subscription";
import { encodePathParam, request, type RequestOptions } from "../request.js";

/** GET /api/v1/subscription */
export function getSubscription(
  apiPrefix: string | undefined,
  _args: Record<string, never> = {},
  options?: RequestOptions,
): Promise<SubscriptionView> {
  return request<SubscriptionView>({ apiPrefix, method: "GET", path: `subscription`, options });
}

/** POST /api/v1/subscription/activate */
export function activateSubscription(
  apiPrefix: string | undefined,
  args: { body: ActivateSubscriptionInput },
  options?: RequestOptions,
): Promise<SubscriptionView> {
  return request<SubscriptionView>({ apiPrefix, method: "POST", path: `subscription/activate`, body: args.body, options });
}

/** DELETE /api/v1/subscription */
export function deactivateSubscription(
  apiPrefix: string | undefined,
  _args: Record<string, never> = {},
  options?: RequestOptions,
): Promise<SubscriptionView> {
  return request<SubscriptionView>({ apiPrefix, method: "DELETE", path: `subscription`, options });
}
