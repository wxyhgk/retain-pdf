import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// agent 自己的「问用户」工具（OpenCode 的 question、Claude Code 的 AskUserQuestion，入参都是 {questions: [{header, question, options: [{label, description}]}]}），
// 2026-11-30：OpenCode v2 在 ACP 下把这种问题一律当成用户关掉了（它的 ACP 层收到 form.created 直接 cancel，不走 elicitation），
// 回答就停在「正在确认你的需求」。工具卡片改画成「AI 想问你」：问题和选项，点一个选项就当成下一句发给它；已经答了的写答了什么。
import { useContext } from "react";
import { useAuiState } from "@assistant-ui/react";
import { Button } from "@retainpdf/ui";
import { ITEM_ICON, QuestionIcon } from "@retainpdf/icons";
import { AskSendContext } from "./ask-send.js";
/** 从工具入参认出问题；不是这种工具返回 null。 */
export function toolQuestions(args, argsText = "") {
    let input = args;
    if (!input?.questions && argsText) {
        try {
            input = JSON.parse(argsText);
        }
        catch {
            return null;
        }
    }
    const list = Array.isArray(input?.questions) ? input.questions : null;
    if (!list?.length)
        return null;
    const out = [];
    for (const raw of list) {
        if (typeof raw?.question !== "string")
            return null;
        const options = (Array.isArray(raw.options) ? raw.options : []).flatMap((option) => (typeof option?.label === "string"
            ? [{ label: option.label, ...(typeof option.description === "string" ? { description: option.description } : {}) }]
            : []));
        out.push({ question: raw.question, ...(typeof raw.header === "string" ? { header: raw.header } : {}), ...(raw.multiple === true ? { multiple: true } : {}), options });
    }
    return out;
}
/** 点了一个选项替用户发的那句：一个问题就是选项本身，几个问题写明答的是哪一个。 */
export function questionReply(questions, index, label) {
    return questions.length > 1 ? `「${questions[index].header || questions[index].question}」：${label}` : label;
}
/** 「AI 想问你」：answered 是工具结果里已经答了的（「User has answered…」），这时只写答案、不再给按钮。 */
export function QuestionToolCard({ questions, output }) {
    const send = useContext(AskSendContext);
    const running = useAuiState((state) => state.thread.isRunning);
    const answered = /^User has answered/i.test(output.trim());
    return (_jsxs("section", { className: "ask-question ask-question-tool", "aria-label": "AI \u60F3\u95EE\u4F60", children: [_jsxs("header", { className: "ask-question-head", children: [_jsx(QuestionIcon, { ...ITEM_ICON, "aria-hidden": true }), _jsx("span", { children: answered ? "AI 问过你" : "AI 想问你" })] }), questions.map((question, index) => (_jsxs("div", { className: "ask-question-field", children: [_jsxs("p", { className: "ask-question-label", children: [question.header ? _jsx("strong", { children: question.header }) : null, _jsx("span", { children: question.question })] }), answered ? null : (_jsx("div", { className: "ask-question-choices", children: question.options.map((option) => (_jsxs(Button, { className: "ask-question-choice", disabled: !send || running, title: running ? "等这一轮答完再点" : `就答「${option.label}」`, onClick: () => send?.(questionReply(questions, index, option.label)), children: [_jsx("span", { children: option.label }), option.description ? _jsx("small", { children: option.description }) : null] }, option.label))) }))] }, index))), answered ? _jsx("p", { className: "ask-question-label", children: output.replace(/^User has answered your questions:\s*/i, "").replace(/\. You can now continue.*$/s, "") }) : (_jsx("p", { className: "ask-question-label", children: "\u70B9\u4E00\u4E2A\u9009\u9879\u5C31\u5F53\u6210\u4E0B\u4E00\u53E5\u53D1\u7ED9\u5B83\uFF0C\u4E5F\u53EF\u4EE5\u5728\u4E0B\u9762\u81EA\u5DF1\u5199\u3002" }))] }));
}
