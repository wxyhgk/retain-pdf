// 接口设置顶上选了「RetainPDF 订阅」时，那张卡里的一块（AccessCard）：
// 没激活填邀请码；激活了写档位、到期、剩余页额度，能解绑。激活成功就顺手存成走订阅，不用再点一次保存。
//
// 邀请码只在这个输入框和那一次请求里，交出去就清空，不记到本机。
import { useState } from "react";
import { InviteIcon, LoadingIcon, UnbindIcon } from "@retainpdf/icons";
import { Button, Input } from "@retainpdf/ui";
import { hasActivePeriod, needsInvite, planLabel, subscriptionProblemText } from "../domain/subscription.js";
import { FieldLabel } from "./FieldLabel.jsx";
import { useCredentialsController } from "./useCredentialsController.js";
import { SubscriptionPoster } from "./SubscriptionPoster.jsx";
import { useSubscription } from "./use-subscription.js";

function dateText(value: string | null): string {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`;
}

export function SubscriptionPanel() {
  const { handlers } = useCredentialsController();
  const { subscription, state } = useSubscription();
  const [invite, setInvite] = useState("");
  const { view, busy, error, loading } = state;

  if (!subscription || (!view && loading)) {
    return <p className="credential-subscription-note" role="status">正在读取订阅…</p>;
  }
  if (!view?.available) {
    return <p className="credential-subscription-note" role="note">这个版本没有接上订阅服务，请换成自己的 Key。</p>;
  }

  if (needsInvite(view)) {
    const submit = async () => {
      const activated = await subscription.activate(invite);
      if (!activated) return;
      setInvite("");
      await handlers?.save?.();
    };
    const problem = error || (view.error ? subscriptionProblemText(view.error.code) : "");
    return (
      <form
        className="credential-subscription-invite"
        data-subscription-state="invite"
        onSubmit={(event) => { event.preventDefault(); void submit(); }}
      >
        <label>
          <FieldLabel icon={<InviteIcon />}>邀请码</FieldLabel>
          <Input
            id="subscription-invite-code"
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="inv_…"
            value={invite}
            disabled={Boolean(busy)}
            onChange={(event) => { setInvite(event.currentTarget.value); subscription.clearError(); }}
          />
        </label>
        <Button id="subscription-activate" type="submit" variant="primary" disabled={Boolean(busy) || !invite.trim()}>
          {busy ? <LoadingIcon className="animate-spin" aria-hidden="true" /> : null}
          {busy ? "激活中…" : "激活"}
        </Button>
        {problem ? <p className="credential-subscription-problem" role="alert">{problem}</p> : null}
        <SubscriptionPoster />
      </form>
    );
  }

  const account = view.account;
  const plan = planLabel(account?.plan);
  const active = hasActivePeriod(view);
  const expired = Boolean(account) && !active;
  const total = Math.max(0, account?.credits_total ?? 0);
  const left = Math.max(0, account?.credits_left ?? 0);
  const until = dateText(account?.period_ends_at ?? null);
  const problem = error || (view.error ? subscriptionProblemText(view.error.code) : "");
  return (
    <div className="credential-subscription-account" data-subscription-state="active">
      {active ? (
        <>
          <p className="credential-subscription-credits">
            <strong>{left.toLocaleString("en-US")}</strong>
            <span>/ {total.toLocaleString("en-US")} 页额度</span>
          </p>
          <meter className="credential-subscription-meter" min={0} max={total || 1} value={left} aria-label="剩余页额度" />
          <p className="credential-subscription-note">{[plan, until ? `${until}到期` : ""].filter(Boolean).join(" · ")}</p>
        </>
      ) : null}
      {expired ? <p className="credential-subscription-note" role="status">订阅已到期。</p> : null}
      {problem ? <p className="credential-subscription-problem" role="alert">{problem}</p> : null}
      <Button id="subscription-deactivate" variant="secondary" size="sm" disabled={Boolean(busy)} onClick={() => void subscription.deactivate()}>
        {busy ? <LoadingIcon className="animate-spin" aria-hidden="true" /> : <UnbindIcon aria-hidden="true" />}
        解绑这台设备
      </Button>
      {expired ? <SubscriptionPoster renew /> : null}
    </div>
  );
}
