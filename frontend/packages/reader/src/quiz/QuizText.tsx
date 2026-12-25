// 题里的一段字：Markdown 和公式照排。
import { useRef, type ReactElement } from "react";

import { useMarkdownBody } from "../shared/react/use-markdown-body.js";

export function QuizText({ body, inline = false, className = "" }: { body: string; inline?: boolean; className?: string }): ReactElement {
  const host = useRef<HTMLDivElement | null>(null);
  useMarkdownBody(host, body, { inline });
  return <div ref={host} className={`reader-quiz-text ${className}`.trim()} />;
}
