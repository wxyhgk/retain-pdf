export class PermissionStore {
    pending = new Map();
    questions = new Map();
    questionSeq = 0;
    listeners = new Set();
    version = 0;
    add(request) {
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
    ask(request) {
        if (request.mode !== "form")
            return Promise.resolve({ action: "decline" });
        return new Promise((resolve) => {
            this.questionSeq += 1;
            const id = `q${this.questionSeq}`;
            this.questions.set(id, {
                id,
                request,
                resolve: (response) => {
                    if (!this.questions.delete(id))
                        return;
                    this.bump();
                    resolve(response);
                },
            });
            this.bump();
        });
    }
    /** 等着答的问题（先问的在前）。 */
    pendingQuestions() {
        return [...this.questions.values()];
    }
    get(toolCallId) {
        return this.pending.get(toolCallId);
    }
    all() {
        return [...this.pending.values()];
    }
    /** 关窗 / 停下时，没回的都按取消回掉，agent 不会一直等。 */
    cancelAll() {
        for (const item of [...this.pending.values()])
            item.resolve({ outcome: { outcome: "cancelled" } });
        for (const item of [...this.questions.values()])
            item.resolve({ action: "cancel" });
    }
    subscribe = (listener) => {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    };
    snapshot = () => this.version;
    bump() {
        this.version += 1;
        for (const listener of this.listeners)
            listener();
    }
}
