//! RetainPDF 订阅（按页卖翻译）：这台设备的激活、档位和剩余页额度。方案见 docs/ops/planning/translation-subscription/。

use crate::app::AppState;
use crate::routes::subscription;

crate::endpoints! {
    state: AppState;
    owner: providers;
    /// 订阅状态：能不能用、激活没有、档位和剩余页额度（激活过就去中转查一次）
    GET "/api/v1/subscription" => subscription::get_subscription_route, admin by(none);
    /// 用邀请码激活这台设备（设备令牌只存本机）
    POST "/api/v1/subscription/activate" => subscription::activate_subscription_route, admin by(none);
    /// 在本机解绑（删掉本机存的设备令牌）
    DELETE "/api/v1/subscription" => subscription::delete_subscription_route, admin by(none);
}
