// 输入框那一行 ACP 按钮的弹窗（answerer-dialog.tsx 的 AgentDialog）里的 agent：能用的列在第一页（点了就换），没装的收进
// 「更多 agent」那一页（2026-11-29 用户：以前几十个「要先装」的胶囊全摊在下拉最上面，「非常乱」）。点没装的给安装命令。
import { createContext, useState, type ReactElement } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@retainpdf/ui";

import type { AskAgent } from "../contract.js";
import { useCopyToClipboard } from "../ui/hooks/use-copy-to-clipboard.js";
import { AgentIcon } from "./BrandIcon.js";

/** 下拉里写短一点：「RetainPDF 自带模型」→「自带模型」。 */
export function shortAgentName(name: string): string {
  return name.replace(/^RetainPDF\s*/, "") || name;
}

export type AskAgentsState = {
  agents: readonly AskAgent[];
  agentId: string;
  onAgent: (id: string) => void;
};

export const AskAgentsContext = createContext<AskAgentsState | null>(null);

/** 能用的、没装的分开（宿主给的顺序不变）。 */
export function splitAgents(agents: readonly AskAgent[]): { ready: AskAgent[]; missing: AskAgent[] } {
  return { ready: agents.filter((agent) => agent.available !== false), missing: agents.filter((agent) => agent.available === false) };
}

export function InstallHint({ agent }: { agent: AskAgent }): ReactElement {
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  if (!agent.install) return <p className="ask-answerer-install">{agent.reason || "这台电脑上还用不了。"}</p>;
  return (
    <p className="ask-answerer-install">
      <span>在终端里跑一次，装好后重开提问窗：</span>
      <code title={agent.install}>{agent.install}</code>
      <Button
        className="ask-icon"
        aria-label={`复制「${agent.name}」的安装命令`}
        title={isCopied ? "已复制" : "复制安装命令"}
        onClick={() => copyToClipboard(agent.install || "")}
      >
        <Copy size={13} aria-hidden />
      </Button>
    </p>
  );
}

/** ACP 弹窗第一页：能用的 agent 一行一个，点了就换（换 agent 会开新会话，主对话照旧接着）。 */
export function AgentRow({ agents, agentId, onAgent }: AskAgentsState): ReactElement | null {
  const { ready } = splitAgents(agents);
  if (!ready.length) return null;
  return (
    <div className="ask-answerer-list" role="radiogroup" aria-label="谁来答">
      {ready.map((agent) => (
        <Button
          key={agent.id}
          role="radio"
          aria-checked={agent.id === agentId}
          className="ask-answerer-item ask-answerer-agent"
          title={agent.description || agent.name}
          onClick={() => onAgent(agent.id)}
        >
          <AgentIcon id={agent.id} name={agent.name} size={16} />
          <span className="ask-answerer-item-name">{shortAgentName(agent.name)}</span>
          {agent.id === agentId ? <Check size={14} className="ask-answerer-check" aria-hidden /> : null}
        </Button>
      ))}
    </div>
  );
}

/** 「更多 agent」那一页：没装的一行一个，点开给安装命令（再点收起）。 */
export function MissingAgents({ agents }: { agents: readonly AskAgent[] }): ReactElement {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="ask-answerer-list">
      {agents.map((agent) => (
        <div key={agent.id} className="ask-answerer-missing">
          <Button
            className="ask-answerer-item ask-answerer-agent"
            data-missing="true"
            aria-expanded={open === agent.id}
            title={`${agent.name}：${agent.reason || "要先装"}`}
            onClick={() => setOpen((current) => (current === agent.id ? null : agent.id))}
          >
            <AgentIcon id={agent.id} name={agent.name} size={16} />
            <span className="ask-answerer-item-name">{shortAgentName(agent.name)}</span>
            <small>要先装</small>
          </Button>
          {open === agent.id ? <InstallHint agent={agent} /> : null}
        </div>
      ))}
    </div>
  );
}
