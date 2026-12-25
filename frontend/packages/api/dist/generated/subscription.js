// 生成文件，不要手改。来源：contracts/subscription.v1.schema.json 的 endpoints。
// 重新生成：npm --prefix frontend/packages/api run generate:client
import { request } from "../request.js";
/** GET /api/v1/subscription */
export function getSubscription(apiPrefix, _args = {}, options) {
    return request({ apiPrefix, method: "GET", path: `subscription`, options });
}
/** POST /api/v1/subscription/activate */
export function activateSubscription(apiPrefix, args, options) {
    return request({ apiPrefix, method: "POST", path: `subscription/activate`, body: args.body, options });
}
/** DELETE /api/v1/subscription */
export function deactivateSubscription(apiPrefix, _args = {}, options) {
    return request({ apiPrefix, method: "DELETE", path: `subscription`, options });
}
