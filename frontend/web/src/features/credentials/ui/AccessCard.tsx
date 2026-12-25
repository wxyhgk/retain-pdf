// 接口设置最上面的一张卡：翻译和 OCR 用 RetainPDF 订阅，还是用自己的 Key（2026-12-25 用户：把订阅放在显眼位置）。
// 以前订阅夹在「API 服务」的下拉里，不点开看不到。这个版本接了订阅服务才有这张卡；已经选着订阅的一定有，不然没法换回来。
// 选订阅时下面 OCR、翻译两张卡整个收起（只藏不卸：里面是非受控的输入，卸掉就丢了填过的）。
import type { ReactNode } from "react";
import { KeyIcon } from "@retainpdf/icons";
import { BrandLogo } from "@/ui/icons/BrandLogo.jsx";
import { RETAINPDF_LOGO } from "@/platform/config/brand-logos.js";
import { SUBSCRIPTION_LABEL, SUBSCRIPTION_PROVIDER_ID } from "@/platform/config/subscription.js";
import { needsInvite } from "../domain/subscription.js";
import { ChoiceTiles } from "./ChoiceTiles.jsx";
import { SubscriptionPanel } from "./SubscriptionPanel.jsx";
import { useCredentialsController } from "./useCredentialsController.js";
import { useSubscription } from "./use-subscription.js";

export function AccessCard({ disabled = false, footerAction = null }: { disabled?: boolean; footerAction?: ReactNode }) {
  const { view, handlers } = useCredentialsController();
  const { state } = useSubscription();
  const subscribed = Boolean(view.subscriptionSelected);
  if (!subscribed && !state.view?.available) return null;
  // 激活成功会顺手保存，所以还在填邀请码时不放保存按钮。
  const savable = subscribed && Boolean(state.view?.available) && !needsInvite(state.view);
  return (
    <section className="credential-card credential-access-card" data-credential-access={subscribed ? "subscription" : "own"}>
      <ChoiceTiles
        label="翻译和 OCR 用哪个"
        value={subscribed ? "subscription" : "own"}
        disabled={disabled}
        onChange={(value) => handlers?.changeTranslationProvider?.(
          value === "subscription" ? SUBSCRIPTION_PROVIDER_ID : `${view.translationProvider || "custom"}`,
        )}
        options={[
          {
            value: "subscription",
            icon: <BrandLogo className="credential-choice-tile-logo" logo={RETAINPDF_LOGO} />,
            label: SUBSCRIPTION_LABEL,
            title: "翻译和 OCR 都不用自己的 Key，按页扣额度",
            props: { "data-credential-access-option": "subscription" },
          },
          {
            value: "own",
            icon: <KeyIcon />,
            label: "自己的 Key",
            title: "填自己在服务商那里申请的 Key",
            props: { "data-credential-access-option": "own" },
          },
        ]}
      />
      {subscribed ? <SubscriptionPanel /> : null}
      {savable && footerAction ? <div className="credential-card-footer credential-access-footer">{footerAction}</div> : null}
    </section>
  );
}
