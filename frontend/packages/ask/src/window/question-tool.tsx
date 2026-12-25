// agent 自己的「问用户」工具（OpenCode 的 question、Claude Code 的 AskUserQuestion，入参都是 {questions: [{header, question, options: [{label, description}]}]}），
// 2026-11-30：OpenCode v2 在 ACP 下把这种问题一律当成用户关掉了（它的 ACP 层收到 form.created 直接 cancel，不走 elicitation），
// 回答就停在「正在确认你的需求」。工具卡片改画成「AI 想问你」：问题和选项，点一个选项就当成下一句发给它；已经答了的写答了什么。
import { useContext, type ReactElement } from "react";
import { useAuiState } from "@assistant-ui/react";
import { Button } from "@retainpdf/ui";
import { ITEM_ICON, QuestionIcon } from "@retainpdf/icons";

import { AskSendContext } from "./ask-send.js";

export type ToolQuestion = { header?: string; question: string; multiple?: boolean; options: { label: string; description?: string }[] };

/** 从工具入参认出问题；不是这种工具返回 null。 */
export function toolQuestions(args: unknown, argsText = ""): ToolQuestion[] | null {
  let input = args as { questions?: unknown } | null;
  if (!input?.questions && argsText) {
    try {
      input = JSON.parse(argsText);
    } catch {
      return null;
    }
  }
  const list = Array.isArray(input?.questions) ? input.questions : null;
  if (!list?.length) return null;
  const out: ToolQuestion[] = [];
  for (const raw of list as Record<string, unknown>[]) {
    if (typeof raw?.question !== "string") return null;
    const options = (Array.isArray(raw.options) ? raw.options : []).flatMap((option: Record<string, unknown>) => (typeof option?.label === "string"
      ? [{ label: option.label, ...(typeof option.description === "string" ? { description: option.description } : {}) }]
      : []));
    out.push({ question: raw.question, ...(typeof raw.header === "string" ? { header: raw.header } : {}), ...(raw.multiple === true ? { multiple: true } : {}), options });
  }
  return out;
}

/** 点了一个选项替用户发的那句：一个问题就是选项本身，几个问题写明答的是哪一个。 */
export function questionReply(questions: readonly ToolQuestion[], index: number, label: string): string {
  return questions.length > 1 ? `「${questions[index].header || questions[index].question}」：${label}` : label;
}

/** 「AI 想问你」：answered 是工具结果里已经答了的（「User has answered…」），这时只写答案、不再给按钮。 */
export function QuestionToolCard({ questions, output }: { questions: readonly ToolQuestion[]; output: string }): ReactElement {
  const send = useContext(AskSendContext);
  const running = useAuiState((state) => state.thread.isRunning);
  const answered = /^User has answered/i.test(output.trim());
  return (
    <section className="ask-question ask-question-tool" aria-label="AI 想问你">
      <header className="ask-question-head">
        <QuestionIcon {...ITEM_ICON} aria-hidden />
        <span>{answered ? "AI 问过你" : "AI 想问你"}</span>
      </header>
      {questions.map((question, index) => (
        <div key={index} className="ask-question-field">
          <p className="ask-question-label">
            {question.header ? <strong>{question.header}</strong> : null}
            <span>{question.question}</span>
          </p>
          {answered ? null : (
            <div className="ask-question-choices">
              {question.options.map((option) => (
                <Button
                  key={option.label}
                  className="ask-question-choice"
                  disabled={!send || running}
                  title={running ? "等这一轮答完再点" : `就答「${option.label}」`}
                  onClick={() => send?.(questionReply(questions, index, option.label))}
                >
                  <span>{option.label}</span>
                  {option.description ? <small>{option.description}</small> : null}
                </Button>
              ))}
            </div>
          )}
        </div>
      ))}
      {answered ? <p className="ask-question-label">{output.replace(/^User has answered your questions:\s*/i, "").replace(/\. You can now continue.*$/s, "")}</p> : (
        <p className="ask-question-label">点一个选项就当成下一句发给它，也可以在下面自己写。</p>
      )}
    </section>
  );
}
