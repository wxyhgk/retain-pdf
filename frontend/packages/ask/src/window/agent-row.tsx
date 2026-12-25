// 输入框那一行 ACP 按钮的弹窗（answerer-dialog.tsx 的 AgentDialog）里的 agent：能用的列在第一页（点了就换），没装的收进
// 「更多 agent」那一页（2026-11-29 用户：以前几十个「要先装」的胶囊全摊在下拉最上面，「非常乱」）。点没装的给安装命令。
// 2026-12-02：宿主能代装的（后端装进自己的目录，不碰用户全局）多一个「装上」；推荐的（OpenCode，有免费模型）没装时第一页就给「装上」。
import { createContext, useState, type ReactElement } from "react";
import { CopyIcon, DoneIcon, DownloadIcon, ITEM_ICON, LoadingIcon } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import type { AskAgent } from "../contract.js";
import type { AskAgentInstall } from "./use-agents.js";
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
  /** 宿主能代装时给：点「装上」，装好就换成它。installingId 是正在装的那个。 */
  install?: (agent: AskAgent) => void;
  installingId?: string;
};

type InstallProps = Pick<AskAgentsState, "install" | "installingId">;

export const AskAgentsContext = createContext<AskAgentsState | null>(null);

/** 能用的、没装的分开（宿主给的顺序不变）。 */
export function splitAgents(agents: readonly AskAgent[]): { ready: AskAgent[]; missing: AskAgent[] } {
  return { ready: agents.filter((agent) => agent.available !== false), missing: agents.filter((agent) => agent.available === false) };
}

/** 「装上」按钮：宿主能代装、这个 agent 也能装时才画；正在装转圈、按不动。 */
export function InstallButton({ agent, install, installingId }: { agent: AskAgent } & InstallProps): ReactElement | null {
  if (!install || !agent.installable) return null;
  const busy = installingId === agent.id || Boolean(agent.installing);
  return (
    <Button className="ask-answerer-install-go" disabled={busy} title={`让 RetainPDF 把「${agent.name}」装进自己的目录（不动你电脑上别的东西）`} onClick={() => install(agent)}>
      {busy ? <LoadingIcon {...ITEM_ICON} className="ask-spin" aria-hidden /> : <DownloadIcon {...ITEM_ICON} aria-hidden />}
      <span>{busy ? "正在装" : "装上"}</span>
    </Button>
  );
}

export function InstallHint({ agent, install, installingId }: { agent: AskAgent } & InstallProps): ReactElement {
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  const go = install && agent.installable ? <InstallButton agent={agent} install={install} installingId={installingId} /> : null;
  if (!agent.install) return <p className="ask-answerer-install">{go || agent.reason || "这台电脑上还用不了。"}</p>;
  return (
    <p className="ask-answerer-install">
      {go}
      <span>在终端里跑一次，装好后重开提问窗：</span>
      <code title={agent.install}>{agent.install}</code>
      <Button
        className="ask-icon"
        aria-label={`复制「${agent.name}」的安装命令`}
        title={isCopied ? "已复制" : "复制安装命令"}
        onClick={() => copyToClipboard(agent.install || "")}
      >
        <CopyIcon {...ITEM_ICON} aria-hidden />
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
          {agent.tag ? <small>{agent.tag}</small> : null}
          {agent.id === agentId ? <DoneIcon {...ITEM_ICON} className="ask-answerer-check" aria-hidden /> : null}
        </Button>
      ))}
    </div>
  );
}

/** 「更多 agent」那一页：没装的一行一个，点开给安装命令（再点收起）。 */
export function MissingAgents({ agents, install, installingId }: { agents: readonly AskAgent[] } & InstallProps): ReactElement {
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
            <small>{agent.tag ? `${agent.tag} · ` : ""}{installingId === agent.id || agent.installing ? "正在装" : "要先装"}</small>
          </Button>
          {open === agent.id ? <InstallHint agent={agent} install={install} installingId={installingId} /> : null}
        </div>
      ))}
    </div>
  );
}

/** ACP 弹窗第一页：推荐的 agent 没装、宿主能代装时，列在能用的下面，一点就装（装好换成它）。 */
export function RecommendedInstall({ agents, install, installingId }: { agents: readonly AskAgent[] } & InstallProps): ReactElement | null {
  const agent = agents.find((entry) => entry.recommended && entry.available === false && entry.installable);
  if (!agent || !install) return null;
  return (
    <div className="ask-answerer-item ask-answerer-agent ask-answerer-recommend" title={agent.description || agent.name}>
      <AgentIcon id={agent.id} name={agent.name} size={16} />
      <span className="ask-answerer-item-name">{shortAgentName(agent.name)}</span>
      {agent.tag ? <small>{agent.tag}</small> : null}
      <InstallButton agent={agent} install={install} installingId={installingId} />
    </div>
  );
}

/** 窗口顶上一行：正在装哪个（装好就能问），或者没装上的原因和「再试」。 */
export function InstallNote({ installing, onRetry }: { installing: AskAgentInstall; onRetry: () => void }): ReactElement {
  if (!installing.error) {
    return (
      <p className="ask-install-note" role="status">
        <LoadingIcon {...ITEM_ICON} className="ask-spin" aria-hidden />
        正在装 {installing.name}，装好就能问（第一次要下载，可能要一两分钟）。
      </p>
    );
  }
  return (
    <p className="ask-install-note ask-error" role="alert">
      {installing.name} 没装上：{installing.error}
      <Button className="ask-answerer-install-go" onClick={onRetry}>再试</Button>
    </p>
  );
}
