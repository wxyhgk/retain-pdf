/** 输入框那一行（Thread 的 ComposerExtra 插槽）：ACP、模型、思考三颗按钮（2026-11-29 从 assistant-ui 的 ModelSelector 下拉拆开）。
 * ACP、模型各点开一个居中的弹窗（answerer-dialog.tsx）；思考按钮点开从下往上拉的竖滑块（thinking-dial.tsx，仿 Claude 桌面版的
 * 胶囊滑块，../ui/elements/effort-slider.tsx），只有开 / 关的点一下就换。别的设置项（模式、快速……）收在「更多」里。
 * 思考强度的颜色还染输入框和周围、模型厂商的标志做聊天背景的水印（AskWindow）。
 * 数据是 ACP 的 configOptions（agent 开会话时给，见 ../acp/config.ts）和宿主列出的 agent。
 * 档位名、说明照 agent 报的（档位个数按模型真实能力，2026-11-27 后端 feat/ask-thinking-levels）。
 */
import { createContext, useContext, type ReactElement } from "react";
import { ITEM_ICON, SettingsIcon } from "@retainpdf/icons";
import { Select } from "@retainpdf/ui";

import type { AskConfigOption } from "../contract.js";
import { BrandIcon, brandFor } from "./BrandIcon.js";
import { AskAgentsContext } from "./agent-row.js";
import { AgentDialog, ModelDialog } from "./answerer-dialog.js";
import { ThinkingButton } from "./thinking-dial.js";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/shadcn/popover.js";

export type AskConfigState = {
  options: readonly AskConfigOption[];
  set: (configId: string, value: string | boolean) => void;
};

export const AskConfigContext = createContext<AskConfigState | null>(null);

/** 设置项分三类：模型、思考强度、其余。 */
export function splitConfig(options: readonly AskConfigOption[]) {
  const model = options.find((option) => option.category === "model" && option.type === "select" && option.options.length) || null;
  const thought = options.find((option) => option.category === "thought_level" && option.type === "select" && option.options.length) || null;
  const rest = options.filter((option) => option !== model && option !== thought);
  return { model, thought, rest };
}

/** 档位显示的名字：照 agent 报的（自带 agent 2026-11-27 起报中文：不思考 / 思考 / 极浅 / 浅 / 中 / 深 / 很深 / 最深）；没名字写值。
 * 以前名字就是值时前端换中文，后端给了名字以后删掉（feat/ask-thinking-levels）。 */
export function levelName(choice: { value: string; name?: string }): string {
  return `${choice.name || ""}`.trim() || choice.value;
}

function OtherSettings({ options, set }: { options: readonly AskConfigOption[]; set: AskConfigState["set"] }): ReactElement | null {
  if (!options.length) return null;
  return (
    <Popover>
      <PopoverTrigger className="ask-icon ask-config-more" aria-label="更多设置" title={options.map((option) => option.name).join("、")}>
        <SettingsIcon {...ITEM_ICON} aria-hidden />
      </PopoverTrigger>
      <PopoverContent align="start" side="top" className="ask-config-panel">
        {options.map((option) => (
          <label key={option.id} className="ask-config-row" title={option.description || ""}>
            <span>{option.name}</span>
            <Select
              size="sm"
              value={option.type === "boolean" ? (option.currentValue ? "on" : "off") : `${option.currentValue}`}
              onChange={(event) => set(option.id, option.type === "boolean" ? event.target.value === "on" : event.target.value)}
            >
              {option.type === "boolean"
                ? [<option key="on" value="on">开</option>, <option key="off" value="off">关</option>]
                : option.options.map((choice) => <option key={choice.value} value={choice.value} title={choice.description || ""}>{choice.name}</option>)}
            </Select>
          </label>
        ))}
      </PopoverContent>
    </Popover>
  );
}

/**
 * 思考强度的颜色：不认档位的值，只看它在 agent 给的列表里排第几（agent 按从弱到强排）。
 * 第一档是灰的；往后从绿（--ok）过渡到橙（--warn）再到红（--danger），agent 给几档就分几段。
 */
export function effortColor(index: number, count: number): string {
  if (count <= 1 || index <= 0) return "var(--muted)";
  // 只有开 / 关：开着是中间那个橙色，不是「最强」的红（2026-11-27 用户看到一个红的 on 觉得诡异）。
  if (count === 2) return "var(--warn)";
  const t = Math.min(1, index / (count - 1));
  if (t <= 0.5) return `color-mix(in srgb, var(--warn) ${Math.round((t / 0.5) * 100)}%, var(--ok))`;
  return `color-mix(in srgb, var(--danger) ${Math.round(((t - 0.5) / 0.5) * 100)}%, var(--warn))`;
}

/** 当前思考强度的颜色（按它在 agent 列表里的位置）；没有思考强度这一项是 null。第一档（index 0）算「没开」。 */
export function currentEffort(options: readonly AskConfigOption[]): { color: string; on: boolean } | null {
  const { thought } = splitConfig(options);
  if (!thought) return null;
  const index = thought.options.findIndex((choice) => choice.value === `${thought.currentValue}`);
  return { color: effortColor(index, thought.options.length), on: index > 0 };
}

/** 当前模型的厂商（水印用）；没有模型这一项是空串。 */
export function currentModelBrand(options: readonly AskConfigOption[]): string {
  const { model } = splitConfig(options);
  if (!model) return "";
  const choice = model.options.find((entry) => entry.value === `${model.currentValue}`);
  return brandFor(`${model.currentValue}`, choice?.name, choice?.group);
}

/**
 * 输入框那一行（「+」、图片之后）：ACP 按钮选 agent、模型按钮选模型（各点开一个弹窗，answerer-dialog.tsx）、思考按钮调思考强度
 * （点开从下往上拉，thinking-dial.tsx）。2026-11-29 用户：「得分成两栏」「思考强度也单独搞一栏」「减少文字，多用动效」；
 * 以前一颗「谁来答」按钮里 agent、模型、思考全在一个下拉里。别的设置项（模式……）照旧收在「更多」里。
 * ACP 按钮只在能换 agent 时画；模型按钮在 agent 给了模型时画；思考按钮在给了思考强度时画。
 */
export function AskAgentSettings(): ReactElement | null {
  const state = useContext(AskConfigContext);
  const who = useContext(AskAgentsContext);
  const options = state?.options ?? [];
  if (!options.length && !(who && who.agents.length > 1)) return null;
  const set = state?.set ?? (() => {});
  const { model, thought, rest } = splitConfig(options);
  const selected = model ? model.options.find((choice) => choice.value === `${model.currentValue}`) : undefined;
  const label = selected?.name || (model ? `${model.currentValue}` : "");
  return (
    <div className="ask-config">
      {who ? <AgentDialog who={who} /> : null}
      <ModelDialog
        trigger={{
          icon: selected ? <BrandIcon brand={brandFor(selected.value, selected.name, selected.group)} title={selected.group || selected.name} /> : undefined,
          label,
          title: `模型：${label}`,
        }}
        model={model}
        setModel={(value) => { if (model) set(model.id, value); }}
      />
      {thought ? <ThinkingButton thought={thought} set={set} colorAt={effortColor} nameOf={levelName} /> : null}
      <OtherSettings options={rest} set={set} />
    </div>
  );
}
