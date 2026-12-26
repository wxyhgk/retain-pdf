// 等用户答的（权限、agent 反问）：正本在后端的 requests 里，这里只把它摆成画卡片的那几处认得的样子（和 PermissionStore 一样的读法），
// 点了就答给后端。窗口都关了也留着，接上还能答；别的窗口先答了的，后端推来以后这里也跟着没了。
import type { AskRequests, PendingPermission, PendingQuestion } from "../acp/permissions.js";
import type { LiveAnswer, LiveRequest } from "./types.js";

export class LiveRequests implements AskRequests {
  private requests: readonly LiveRequest[] = [];
  /** 点了、后端还没说答好的：先不画，免得点两下。没答成的放回来。 */
  private answering = new Set<string>();
  private listeners = new Set<() => void>();
  private version = 0;

  constructor(private readonly send: (requestId: string, answer: LiveAnswer) => Promise<unknown>) {}

  sync(requests: readonly LiveRequest[]): void {
    if (requests === this.requests) return;
    this.requests = requests;
    for (const id of this.answering) if (!requests.some((request) => request.request_id === id)) this.answering.delete(id);
    this.bump();
  }

  get(toolCallId: string): PendingPermission | undefined {
    const request = this.waiting("permission").find((entry) => entry.tool_call_id === toolCallId);
    if (!request) return undefined;
    return {
      request: { options: request.options.map(({ option_id, name, kind }) => ({ optionId: option_id, name, kind })) } as unknown as PendingPermission["request"],
      resolve: ({ outcome }) => this.answer(request.request_id, outcome.outcome === "selected" ? { option_id: outcome.optionId } : { action: "cancel" }),
    };
  }

  pendingQuestions(): PendingQuestion[] {
    return this.waiting("question").map((request) => ({
      id: request.request_id,
      request: { mode: "form", message: request.message, requestedSchema: request.schema ?? {} } as unknown as PendingQuestion["request"],
      resolve: (response) => this.answer(request.request_id, {
        action: response.action as "accept" | "decline" | "cancel",
        ...("content" in response && response.content ? { content: response.content as object } : {}),
      }),
    }));
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  snapshot = () => this.version;

  private waiting(kind: LiveRequest["kind"]): LiveRequest[] {
    return this.requests.filter((request) => request.kind === kind && !this.answering.has(request.request_id));
  }

  private answer(requestId: string, answer: LiveAnswer): void {
    this.answering.add(requestId);
    this.bump();
    this.send(requestId, answer).catch((error: { status?: number }) => {
      // 409：别的窗口先答了；404：那一轮已经结束。都等后端推来的 requests，不用放回去。
      if (error?.status === 409 || error?.status === 404) return;
      this.answering.delete(requestId);
      this.bump();
    });
  }

  private bump() {
    this.version += 1;
    for (const listener of this.listeners) listener();
  }
}
