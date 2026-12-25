// 凭据功能自带的 React 上下文。
//
// 本功能的组件树有四层（Workbench / Dialog / ProviderPanels / HiddenInputs），
// 逐层传 prop 过于侵入，故由功能自己持有 context；页面只负责在挂载点提供值
// （见 HomeApp 的 CredentialsProviderSlot）。这样功能不 import 任何页面模块，
// 也能被 detail/reader 或测试独立挂载。

import { createContext, useContext, type ReactNode } from "react";
import type { CredentialsState } from "@/features/credentials/domain/state.js";
import type { mountBrowserCredentialsFeature } from "@/features/credentials/domain/browser.js";
import type { SubscriptionController } from "@/features/credentials/domain/subscription.js";
import type { createCredentialsViewFeature } from "@/features/credentials/domain/credentials-view-store.js";

/** 组件只读取快照并订阅变化，宿主提供满足这两个方法的 store 即可。 */
export type CredentialsReadStore = {
  getSnapshot: () => CredentialsState;
  subscribe: (listener: (snapshot: CredentialsState) => void) => () => void;
};

export type CredentialsServices = {
  /** browser.ts 的 mount 返回值（保存/校验/打开弹窗等能力）。 */
  feature: ReturnType<typeof mountBrowserCredentialsFeature>;
  /** credentials-view-store 的视图态与 handlersRef/ref 集合。 */
  view: ReturnType<typeof createCredentialsViewFeature>;
  /** 凭据状态 store，组件只做快照读取与订阅（宿主可只提供这两个方法）。 */
  credentialsStatePort: { store: CredentialsReadStore };
  /** 「RetainPDF 订阅」的账号；单独挂载的宿主可以不给，那就没有这一项。 */
  subscription?: SubscriptionController | null;
};

const CredentialsServicesContext = createContext<CredentialsServices | null>(null);

export function CredentialsProvider({
  value,
  children,
}: {
  value: CredentialsServices;
  children?: ReactNode;
}) {
  return (
    <CredentialsServicesContext.Provider value={value}>
      {children}
    </CredentialsServicesContext.Provider>
  );
}

export function useCredentialsServices(): CredentialsServices {
  const value = useContext(CredentialsServicesContext);
  if (!value) {
    throw new Error("credentials 功能的组件必须挂在 <CredentialsProvider> 之内");
  }
  return value;
}
