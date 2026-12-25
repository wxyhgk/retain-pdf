import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// agent 问用户的问题（ACP elicitation/create 表单，2026-11-30）：输入框上面一张卡片，有选项的画成能点的按钮（多选的能点几个），
// 「其他」那一栏自己写（有字就用写的）；「回答」把答案交回 agent，「不回答」回 decline。关窗、停下由 PermissionStore.cancelAll 回 cancel。
import { useContext, useState, useSyncExternalStore } from "react";
import { Button, Input } from "@retainpdf/ui";
import { ITEM_ICON, QuestionIcon } from "@retainpdf/icons";
import { PermissionContext } from "./blocks.js";
/** 一个字段能选的：enum、oneOf（单选），数组的 items.enum / items.anyOf（多选），布尔是 是 / 否。 */
export function fieldChoices(schema) {
    const raw = schema;
    const fromOptions = (options) => (Array.isArray(options) ? options : []).flatMap((option) => {
        const entry = option;
        return typeof entry.const === "string" ? [{ value: entry.const, label: typeof entry.title === "string" ? entry.title : entry.const, ...(typeof entry.description === "string" ? { description: entry.description } : {}) }] : [];
    });
    const fromEnum = (values) => (Array.isArray(values) ? values.filter((value) => typeof value === "string").map((value) => ({ value, label: value })) : []);
    if (raw.type === "array") {
        const items = (raw.items ?? {});
        return { multiple: true, choices: [...fromOptions(items.anyOf), ...fromEnum(items.enum)] };
    }
    if (raw.type === "boolean")
        return { multiple: false, choices: [{ value: "true", label: "是" }, { value: "false", label: "否" }] };
    return { multiple: false, choices: [...fromOptions(raw.oneOf), ...fromEnum(raw.enum)] };
}
/** 交回去的值按字段类型换：数字字段写的是数字，布尔字段选的是 是 / 否。 */
export function answerValue(schema, picked, typed) {
    const raw = schema;
    const text = typed.trim();
    if (raw.type === "array")
        return text ? [...picked, text] : picked.length ? picked : undefined;
    if (raw.type === "boolean")
        return picked.length ? picked[0] === "true" : undefined;
    if (raw.type === "number" || raw.type === "integer") {
        const number = Number(text || picked[0]);
        return Number.isFinite(number) && (text || picked.length) ? (raw.type === "integer" ? Math.round(number) : number) : undefined;
    }
    return text || picked[0] || undefined;
}
function QuestionCard({ question }) {
    const request = question.request;
    const fields = Object.entries(request.requestedSchema?.properties ?? {});
    const required = new Set(request.requestedSchema?.required ?? []);
    const [picked, setPicked] = useState({});
    const [typed, setTyped] = useState({});
    const values = Object.fromEntries(fields.flatMap(([key, schema]) => {
        const value = answerValue(schema, picked[key] ?? [], typed[key] ?? "");
        return value === undefined ? [] : [[key, value]];
    }));
    const ready = [...required].every((key) => key in values) && (fields.length === 0 || Object.keys(values).length > 0);
    const toggle = (key, value, multiple) => setPicked((current) => {
        const now = current[key] ?? [];
        return { ...current, [key]: multiple ? (now.includes(value) ? now.filter((entry) => entry !== value) : [...now, value]) : now[0] === value ? [] : [value] };
    });
    return (_jsxs("section", { className: "ask-question", "aria-label": "AI \u5728\u95EE\u4F60", children: [_jsxs("header", { className: "ask-question-head", children: [_jsx(QuestionIcon, { ...ITEM_ICON, "aria-hidden": true }), _jsx("span", { children: request.message || "AI 在问你" })] }), fields.map(([key, schema]) => {
                const { multiple, choices } = fieldChoices(schema);
                const raw = schema;
                const now = picked[key] ?? [];
                return (_jsxs("div", { className: "ask-question-field", children: [raw.title || raw.description ? (_jsxs("p", { className: "ask-question-label", children: [raw.title ? _jsx("strong", { children: raw.title }) : null, raw.description ? _jsx("span", { children: raw.description }) : null] })) : null, choices.length ? (_jsx("div", { className: "ask-question-choices", role: multiple ? "group" : "radiogroup", children: choices.map((choice) => (_jsxs(Button, { className: "ask-question-choice", role: multiple ? "checkbox" : "radio", "aria-checked": now.includes(choice.value), title: choice.description || choice.label, onClick: () => toggle(key, choice.value, multiple), children: [_jsx("span", { children: choice.label }), choice.description ? _jsx("small", { children: choice.description }) : null] }, choice.value))) })) : null, raw.type !== "boolean" ? (_jsx(Input, { size: "sm", type: raw.type === "number" || raw.type === "integer" ? "number" : "text", value: typed[key] ?? "", placeholder: choices.length ? "其他（自己写）" : "写你的回答", "aria-label": choices.length ? `${raw.title || key}：其他` : raw.title || key, onChange: (event) => setTyped((current) => ({ ...current, [key]: event.target.value })) })) : null] }, key));
            }), _jsxs("div", { className: "ask-question-actions", children: [_jsx(Button, { size: "sm", variant: "ghost", onClick: () => question.resolve({ action: "decline" }), children: "\u4E0D\u56DE\u7B54" }), _jsx(Button, { size: "sm", variant: "primary", disabled: !ready, onClick: () => question.resolve({ action: "accept", content: values }), children: "\u56DE\u7B54" })] })] }));
}
/** 输入框上面：agent 等着用户答的问题，一个一张卡片。 */
export function AskQuestions() {
    const store = useContext(PermissionContext);
    useSyncExternalStore(store?.subscribe ?? noopSubscribe, store?.snapshot ?? zero);
    const questions = store?.pendingQuestions() ?? [];
    if (!questions.length)
        return null;
    return _jsx(_Fragment, { children: questions.map((question) => _jsx(QuestionCard, { question: question }, question.id)) });
}
const noopSubscribe = () => () => { };
const zero = () => 0;
