// agent 问用户的问题（ACP elicitation/create 表单，2026-11-30）：输入框上面一张卡片，有选项的画成能点的按钮（多选的能点几个），
// 「其他」那一栏自己写（有字就用写的）；「回答」把答案交回 agent，「不回答」回 decline。关窗、停下由 PermissionStore.cancelAll 回 cancel。
import { useContext, useState, useSyncExternalStore, type ReactElement } from "react";
import type { ElicitationPropertySchema } from "@agentclientprotocol/sdk";
import { Button, Input } from "@retainpdf/ui";
import { ITEM_ICON, QuestionIcon } from "@retainpdf/icons";

import type { PendingQuestion } from "../acp/permissions.js";
import { PermissionContext } from "./blocks.js";

type Choice = { value: string; label: string; description?: string };
type Answer = string | number | boolean | string[];

/** 一个字段能选的：enum、oneOf（单选），数组的 items.enum / items.anyOf（多选），布尔是 是 / 否。 */
export function fieldChoices(schema: ElicitationPropertySchema): { multiple: boolean; choices: Choice[] } {
  const raw = schema as Record<string, unknown>;
  const fromOptions = (options: unknown): Choice[] => (Array.isArray(options) ? options : []).flatMap((option) => {
    const entry = option as { const?: unknown; title?: unknown; description?: unknown };
    return typeof entry.const === "string" ? [{ value: entry.const, label: typeof entry.title === "string" ? entry.title : entry.const, ...(typeof entry.description === "string" ? { description: entry.description } : {}) }] : [];
  });
  const fromEnum = (values: unknown): Choice[] => (Array.isArray(values) ? values.filter((value): value is string => typeof value === "string").map((value) => ({ value, label: value })) : []);
  if (raw.type === "array") {
    const items = (raw.items ?? {}) as Record<string, unknown>;
    return { multiple: true, choices: [...fromOptions(items.anyOf), ...fromEnum(items.enum)] };
  }
  if (raw.type === "boolean") return { multiple: false, choices: [{ value: "true", label: "是" }, { value: "false", label: "否" }] };
  return { multiple: false, choices: [...fromOptions(raw.oneOf), ...fromEnum(raw.enum)] };
}

/** 交回去的值按字段类型换：数字字段写的是数字，布尔字段选的是 是 / 否。 */
export function answerValue(schema: ElicitationPropertySchema, picked: string[], typed: string): Answer | undefined {
  const raw = schema as Record<string, unknown>;
  const text = typed.trim();
  if (raw.type === "array") return text ? [...picked, text] : picked.length ? picked : undefined;
  if (raw.type === "boolean") return picked.length ? picked[0] === "true" : undefined;
  if (raw.type === "number" || raw.type === "integer") {
    const number = Number(text || picked[0]);
    return Number.isFinite(number) && (text || picked.length) ? (raw.type === "integer" ? Math.round(number) : number) : undefined;
  }
  return text || picked[0] || undefined;
}

function QuestionCard({ question }: { question: PendingQuestion }): ReactElement {
  const request = question.request as { message: string; requestedSchema?: { properties?: Record<string, ElicitationPropertySchema>; required?: string[] | null } };
  const fields = Object.entries(request.requestedSchema?.properties ?? {});
  const required = new Set(request.requestedSchema?.required ?? []);
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  const [typed, setTyped] = useState<Record<string, string>>({});
  const values = Object.fromEntries(fields.flatMap(([key, schema]) => {
    const value = answerValue(schema, picked[key] ?? [], typed[key] ?? "");
    return value === undefined ? [] : [[key, value]];
  }));
  const ready = [...required].every((key) => key in values) && (fields.length === 0 || Object.keys(values).length > 0);
  const toggle = (key: string, value: string, multiple: boolean) => setPicked((current) => {
    const now = current[key] ?? [];
    return { ...current, [key]: multiple ? (now.includes(value) ? now.filter((entry) => entry !== value) : [...now, value]) : now[0] === value ? [] : [value] };
  });
  return (
    <section className="ask-question" aria-label="AI 在问你">
      <header className="ask-question-head">
        <QuestionIcon {...ITEM_ICON} aria-hidden />
        <span>{request.message || "AI 在问你"}</span>
      </header>
      {fields.map(([key, schema]) => {
        const { multiple, choices } = fieldChoices(schema);
        const raw = schema as { title?: string | null; description?: string | null; type?: string };
        const now = picked[key] ?? [];
        return (
          <div key={key} className="ask-question-field">
            {raw.title || raw.description ? (
              <p className="ask-question-label">
                {raw.title ? <strong>{raw.title}</strong> : null}
                {raw.description ? <span>{raw.description}</span> : null}
              </p>
            ) : null}
            {choices.length ? (
              <div className="ask-question-choices" role={multiple ? "group" : "radiogroup"}>
                {choices.map((choice) => (
                  <Button
                    key={choice.value}
                    className="ask-question-choice"
                    role={multiple ? "checkbox" : "radio"}
                    aria-checked={now.includes(choice.value)}
                    title={choice.description || choice.label}
                    onClick={() => toggle(key, choice.value, multiple)}
                  >
                    <span>{choice.label}</span>
                    {choice.description ? <small>{choice.description}</small> : null}
                  </Button>
                ))}
              </div>
            ) : null}
            {raw.type !== "boolean" ? (
              <Input
                size="sm"
                type={raw.type === "number" || raw.type === "integer" ? "number" : "text"}
                value={typed[key] ?? ""}
                placeholder={choices.length ? "其他（自己写）" : "写你的回答"}
                aria-label={choices.length ? `${raw.title || key}：其他` : raw.title || key}
                onChange={(event) => setTyped((current) => ({ ...current, [key]: event.target.value }))}
              />
            ) : null}
          </div>
        );
      })}
      <div className="ask-question-actions">
        <Button size="sm" variant="ghost" onClick={() => question.resolve({ action: "decline" })}>不回答</Button>
        <Button size="sm" variant="primary" disabled={!ready} onClick={() => question.resolve({ action: "accept", content: values })}>回答</Button>
      </div>
    </section>
  );
}

/** 输入框上面：agent 等着用户答的问题，一个一张卡片。 */
export function AskQuestions(): ReactElement | null {
  const store = useContext(PermissionContext);
  useSyncExternalStore(store?.subscribe ?? noopSubscribe, store?.snapshot ?? zero);
  const questions = store?.pendingQuestions() ?? [];
  if (!questions.length) return null;
  return <>{questions.map((question) => <QuestionCard key={question.id} question={question} />)}</>;
}

const noopSubscribe = () => () => {};
const zero = () => 0;
