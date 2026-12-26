// 等用户点的许可请求（session/request_permission）：窗口在那张工具卡片上画「允许 / 拒绝」，用户点了才回给 agent。
// agent 问用户的问题（ACP elicitation/create 表单，2026-11-30：OpenCode 的 question 工具走它，以前没接，agent 当成用户关掉了）：
// 窗口在输入框上面画一张表单，用户答了、不答、关窗或停下才回。
import type { CreateElicitationRequest, CreateElicitationResponse, RequestPermissionRequest, RequestPermissionResponse } from "@agentclientprotocol/sdk";

/** 等用户答的问题。 */
export type PendingQuestion = {
  id: string;
  request: CreateElicitationRequest;
  resolve: (response: CreateElicitationResponse) => void;
};

/** 等用户点的许可请求（按 toolCallId 认；窗口在那张工具卡片上画按钮）。 */
export type PendingPermission = {
  request: RequestPermissionRequest;
  resolve: (response: RequestPermissionResponse) => void;
};

/** 画卡片的那几处只用这几样：哪张工具卡片等许可、哪几个问题等回答。后端托管的会话另有一份（../live/requests.ts）。 */
export type AskRequests = {
  get: (toolCallId: string) => PendingPermission | undefined;
  pendingQuestions: () => PendingQuestion[];
  subscribe: (listener: () => void) => () => void;
  snapshot: () => number;
};

export class PermissionStore implements AskRequests {
  private pending = new Map<string, PendingPermission>();
  private questions = new Map<string, PendingQuestion>();
  private questionSeq = 0;
  private listeners = new Set<() => void>();
  private version = 0;

  add(request: RequestPermissionRequest): Promise<RequestPermissionResponse> {
    return new Promise((resolve) => {
      const key = request.toolCall.toolCallId;
      this.pending.set(key, {
        request,
        resolve: (response) => {
          this.pending.delete(key);
          this.bump();
          resolve(response);
        },
      });
      this.bump();
    });
  }

  /** agent 问用户（表单）：等用户答。不是表单的（打开网址那种）直接回「不答」。 */
  ask(request: CreateElicitationRequest): Promise<CreateElicitationResponse> {
    if (request.mode !== "form") return Promise.resolve({ action: "decline" });
    return new Promise((resolve) => {
      this.questionSeq += 1;
      const id = `q${this.questionSeq}`;
      this.questions.set(id, {
        id,
        request,
        resolve: (response) => {
          if (!this.questions.delete(id)) return;
          this.bump();
          resolve(response);
        },
      });
      this.bump();
    });
  }

  /** 等着答的问题（先问的在前）。 */
  pendingQuestions(): PendingQuestion[] {
    return [...this.questions.values()];
  }

  get(toolCallId: string): PendingPermission | undefined {
    return this.pending.get(toolCallId);
  }

  all(): PendingPermission[] {
    return [...this.pending.values()];
  }

  /** 关窗 / 停下时，没回的都按取消回掉，agent 不会一直等。 */
  cancelAll(): void {
    for (const item of [...this.pending.values()]) item.resolve({ outcome: { outcome: "cancelled" } });
    for (const item of [...this.questions.values()]) item.resolve({ action: "cancel" });
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  snapshot = () => this.version;

  private bump() {
    this.version += 1;
    for (const listener of this.listeners) listener();
  }
}
