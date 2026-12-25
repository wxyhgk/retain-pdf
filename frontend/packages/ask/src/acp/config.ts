// ACP 的设置项（session/new 的 configOptions、session/update 的 config_option_update、session/set_config_option 的返回）
// → AskConfigOption：分组的可选值摊平，字段补齐。纯函数，测试在 frontend/web/tests/ask/。

import type { AskConfigChoice, AskConfigOption, AskSession } from "../contract.js";

type RawChoice = { value?: unknown; name?: unknown; description?: unknown };
type RawGroup = { group?: unknown; name?: unknown; options?: unknown };
type RawOption = { id?: unknown; name?: unknown; description?: unknown; category?: unknown; type?: unknown; currentValue?: unknown; options?: unknown };

const text = (value: unknown) => (typeof value === "string" ? value : "");

function choices(raw: unknown): AskConfigChoice[] {
  if (!Array.isArray(raw)) return [];
  const out: AskConfigChoice[] = [];
  for (const entry of raw as (RawChoice & RawGroup)[]) {
    if (Array.isArray(entry?.options)) {
      const group = text(entry.name) || text(entry.group);
      for (const inner of entry.options as RawChoice[]) {
        if (typeof inner?.value === "string") out.push({ value: inner.value, name: text(inner.name) || inner.value, ...(text(inner.description) ? { description: text(inner.description) } : {}), ...(group ? { group } : {}) });
      }
    } else if (typeof entry?.value === "string") {
      out.push({ value: entry.value, name: text(entry.name) || entry.value, ...(text(entry.description) ? { description: text(entry.description) } : {}) });
    }
  }
  return out;
}

/** agent 给的设置项 → 窗口用的。认不出的项跳过。 */
export function normalizeConfigOptions(raw: unknown): AskConfigOption[] {
  if (!Array.isArray(raw)) return [];
  const out: AskConfigOption[] = [];
  for (const option of raw as RawOption[]) {
    const id = text(option?.id);
    if (!id) continue;
    const type = option.type === "boolean" ? "boolean" : "select";
    const currentValue = type === "boolean" ? option.currentValue === true : text(option.currentValue);
    out.push({
      id,
      name: text(option.name) || id,
      ...(text(option.description) ? { description: text(option.description) } : {}),
      ...(text(option.category) ? { category: text(option.category) } : {}),
      type,
      currentValue,
      options: type === "select" ? choices(option.options) : [],
    });
  }
  return out;
}

/** 用户想要的值（窗口记的，换会话以后再设一次）里，和 agent 现在的不一样、又是 agent 认的那些。 */
export function pendingConfig(options: readonly AskConfigOption[], desired: Readonly<Record<string, string | boolean>>): [string, string | boolean][] {
  const out: [string, string | boolean][] = [];
  for (const [id, value] of Object.entries(desired)) {
    const option = options.find((entry) => entry.id === id);
    if (!option || option.currentValue === value) continue;
    if (option.type === "boolean" ? typeof value !== "boolean" : !option.options.some((choice) => choice.value === value)) continue;
    out.push([id, value]);
  }
  return out;
}

/** 这项设置是不是开会话时定的（改了要重开会话）。 */
export function needsReopen(session: AskSession, configId: string): boolean {
  const rule = session.reopenOnConfigChange;
  return typeof rule === "function" ? rule(configId) : Boolean(rule);
}

/** 新会话开好以后，把用户选过的设置再设一次（开会话时就定了的不用；设不上就用 agent 现在的）；返回设完的整份设置项。 */
export async function applyDesiredConfig(session: AskSession, desired: Readonly<Record<string, string | boolean>>): Promise<AskConfigOption[]> {
  let config = session.configOptions || [];
  if (!session.setConfigOption) return config;
  for (const [id, value] of pendingConfig(config, desired)) {
    if (needsReopen(session, id)) continue;
    try {
      config = await session.setConfigOption(id, value);
    } catch {
      // 设不上就用 agent 现在的。
    }
  }
  return config;
}
