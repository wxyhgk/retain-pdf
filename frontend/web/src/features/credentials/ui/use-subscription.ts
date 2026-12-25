// 设置里读「RetainPDF 订阅」的账号：挂上时去后端问一次，之后跟着 store。宿主没给就当没有这一项。
import { useEffect } from "react";
import { useStoreSnapshot, type SnapshotStore } from "@/ui/hooks/use-store.js";
import type { SubscriptionState } from "../domain/subscription.js";
import { useCredentialsServices } from "./credentials-context.jsx";

const NONE: SubscriptionState = Object.freeze({ view: null, loading: false, busy: "", error: "" });
const NO_STORE: SnapshotStore<SubscriptionState> = Object.freeze({ getSnapshot: () => NONE, subscribe: () => () => {} });

export function useSubscription() {
  const { subscription = null } = useCredentialsServices();
  const state = useStoreSnapshot(subscription?.store ?? NO_STORE);
  useEffect(() => { void subscription?.refresh(); }, [subscription]);
  return { subscription, state };
}
