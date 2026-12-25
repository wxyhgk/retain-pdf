// 「RetainPDF 订阅」在这台设备上的账号状态：激活没有、哪一档、还剩多少页额度。
//
// 什么时候去问后端：打开设置、打开添加 PDF 的窗口（选了订阅才问）、激活和解绑之后、任务跑完之后。
// 邀请码只经过 activate 的参数，不进 store、不写本机、不打印。
import type { SubscriptionView } from "@/platform/api/index.js";
import { createStore, type Store } from "@/platform/store/store.js";

export type SubscriptionState = {
  /** 后端回的那一份；还没问到是 null。 */
  view: SubscriptionView | null;
  loading: boolean;
  busy: "" | "activate" | "deactivate";
  /** 激活、解绑没成的原因（中文）。 */
  error: string;
};

type SubscriptionActions = {
  patch(state: SubscriptionState, payload?: Partial<SubscriptionState>): SubscriptionState;
};

export type SubscriptionStore = Store<SubscriptionState, SubscriptionActions>;

/** 任务结束到后端把这一单结清，最多 20 秒（后端每 20 秒看一遍），再留几秒给网络。 */
export const SETTLE_DELAY_MS = 25_000;

const PLAN_LABELS: Record<string, string> = { basic: "基础版", standard: "标准版", pro: "专业版" };

/** 档位的中文名；没有生效的这一期是空串，以后新加的档原样显示。 */
export function planLabel(plan: unknown): string {
  const id = `${plan ?? ""}`.trim();
  return PLAN_LABELS[id] || id;
}

/** 有没有生效的这一期。到期以后中转照样回以前的档位，靠到期日是空的来认（2026-12-25 联调查到）。 */
export function hasActivePeriod(view: SubscriptionView | null): boolean {
  return Boolean(view?.account?.plan && view.account.period_ends_at);
}

/** 查额度没查成时给用户看的一句。 */
export function subscriptionProblemText(code: unknown): string {
  if (code === "device_revoked") return "这台设备已被解绑，请重新激活。";
  if (code === "relay_unreachable") return "连不上订阅服务，暂时看不到额度。";
  return "订阅服务出错了，暂时看不到额度。";
}

/** 要重新填邀请码：没激活，或者被后台解绑了。 */
export function needsInvite(view: SubscriptionView | null): boolean {
  return !view?.activated || view.error?.code === "device_revoked";
}

export function createSubscriptionController({
  fetchView,
  activateDevice,
  deactivateDevice,
  setTimer = (run, ms) => setTimeout(run, ms),
  clearTimer = (timer) => clearTimeout(timer as ReturnType<typeof setTimeout>),
}: {
  fetchView: () => Promise<SubscriptionView>;
  activateDevice: (inviteCode: string) => Promise<SubscriptionView>;
  deactivateDevice: () => Promise<SubscriptionView>;
  setTimer?: (run: () => void, ms: number) => unknown;
  clearTimer?: (timer: unknown) => void;
}) {
  const store: SubscriptionStore = createStore<SubscriptionState, SubscriptionActions>({
    name: "subscription",
    initialState: { view: null, loading: false, busy: "", error: "" },
    actions: { patch: (state, payload = {}) => ({ ...state, ...payload }) },
  });
  const { patch } = store.actions;
  // 只认最后一次：激活、解绑的结果不能被更早发出去的查询盖掉。
  let latest = 0;
  let timer: unknown = null;

  async function refresh(): Promise<void> {
    if (store.getSnapshot().busy) return;
    const request = ++latest;
    patch({ loading: true });
    try {
      const view = await fetchView();
      if (request === latest) patch({ view, loading: false });
    } catch {
      // 老后端没有这个接口、后端没起来：留着上一次的，没有就当不能用。
      if (request === latest) patch({ loading: false });
    }
  }

  async function run(busy: "activate" | "deactivate", call: () => Promise<SubscriptionView>): Promise<boolean> {
    if (store.getSnapshot().busy) return false;
    latest += 1;
    patch({ busy, error: "", loading: false });
    try {
      const view = await call();
      patch({ view, busy: "" });
      return true;
    } catch (cause) {
      const message = `${(cause as { message?: string } | null)?.message || ""}`.trim();
      patch({ busy: "", error: message || "没有成功，请稍后重试。" });
      return false;
    }
  }

  async function activate(inviteCode: string): Promise<boolean> {
    const code = `${inviteCode || ""}`.trim();
    if (!code) {
      patch({ error: "先填邀请码。" });
      return false;
    }
    return run("activate", async () => {
      // 被后台解绑的设备本机还存着旧令牌，后端要先删掉它才让重新激活。
      if (store.getSnapshot().view?.activated) await deactivateDevice();
      return activateDevice(code);
    });
  }

  return {
    store,
    refresh,
    activate,
    deactivate: () => run("deactivate", deactivateDevice),
    clearError: () => { if (store.getSnapshot().error) patch({ error: "" }); },
    isActivated: () => !needsInvite(store.getSnapshot().view),
    /** 这一期还剩多少页额度；不知道是 null。 */
    creditsLeft(): number | null {
      const account = store.getSnapshot().view?.account;
      return account ? account.credits_left : null;
    },
    /** 任务跑完：等后端把这一单结清再查。连着跑完几本只查一次。 */
    refreshAfterJob() {
      if (timer !== null) clearTimer(timer);
      timer = setTimer(() => {
        timer = null;
        void refresh();
      }, SETTLE_DELAY_MS);
    },
    dispose() {
      if (timer !== null) clearTimer(timer);
      timer = null;
    },
  };
}

export type SubscriptionController = ReturnType<typeof createSubscriptionController>;
