import type { ActivateSubscriptionInput, SubscriptionView } from "@retainpdf/contracts/subscription";
import { type RequestOptions } from "../request.js";
/** GET /api/v1/subscription */
export declare function getSubscription(apiPrefix: string | undefined, _args?: Record<string, never>, options?: RequestOptions): Promise<SubscriptionView>;
/** POST /api/v1/subscription/activate */
export declare function activateSubscription(apiPrefix: string | undefined, args: {
    body: ActivateSubscriptionInput;
}, options?: RequestOptions): Promise<SubscriptionView>;
/** DELETE /api/v1/subscription */
export declare function deactivateSubscription(apiPrefix: string | undefined, _args?: Record<string, never>, options?: RequestOptions): Promise<SubscriptionView>;
