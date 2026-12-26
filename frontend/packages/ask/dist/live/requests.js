export class LiveRequests {
    send;
    requests = [];
    /** 点了、后端还没说答好的：先不画，免得点两下。没答成的放回来。 */
    answering = new Set();
    listeners = new Set();
    version = 0;
    constructor(send) {
        this.send = send;
    }
    sync(requests) {
        if (requests === this.requests)
            return;
        this.requests = requests;
        for (const id of this.answering)
            if (!requests.some((request) => request.request_id === id))
                this.answering.delete(id);
        this.bump();
    }
    get(toolCallId) {
        const request = this.waiting("permission").find((entry) => entry.tool_call_id === toolCallId);
        if (!request)
            return undefined;
        return {
            request: { options: request.options.map(({ option_id, name, kind }) => ({ optionId: option_id, name, kind })) },
            resolve: ({ outcome }) => this.answer(request.request_id, outcome.outcome === "selected" ? { option_id: outcome.optionId } : { action: "cancel" }),
        };
    }
    pendingQuestions() {
        return this.waiting("question").map((request) => ({
            id: request.request_id,
            request: { mode: "form", message: request.message, requestedSchema: request.schema ?? {} },
            resolve: (response) => this.answer(request.request_id, {
                action: response.action,
                ...("content" in response && response.content ? { content: response.content } : {}),
            }),
        }));
    }
    subscribe = (listener) => {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    };
    snapshot = () => this.version;
    waiting(kind) {
        return this.requests.filter((request) => request.kind === kind && !this.answering.has(request.request_id));
    }
    answer(requestId, answer) {
        this.answering.add(requestId);
        this.bump();
        this.send(requestId, answer).catch((error) => {
            // 409：别的窗口先答了；404：那一轮已经结束。都等后端推来的 requests，不用放回去。
            if (error?.status === 409 || error?.status === 404)
                return;
            this.answering.delete(requestId);
            this.bump();
        });
    }
    bump() {
        this.version += 1;
        for (const listener of this.listeners)
            listener();
    }
}
