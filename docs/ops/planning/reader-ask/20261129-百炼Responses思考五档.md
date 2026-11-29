# 百炼 Responses 协议下 Qwen3.8 的思考档位（2026-11-29）

## 起因

用户在阅读页提问里用百炼的 qwen3.8-flash，连接选的是 OpenAI Responses 协议
（`openai_responses|https://dashscope.aliyuncs.com/compatible-mode/v1|qwen3.8-flash`），提问窗只有一个「认不出来」的开关，
调不了档位（用户原话「我们前端自己的 ai的思考不能调节思考档位呀」，选了「让后端补上」，前端会话转来）。

原因：`thinking_models.json` 里百炼 Qwen3.8 的两条只写了 `protocols: ["openai"]`，Responses 落到「Qwen3.8 自己部署（OpenAI Responses）」
那条，只有 off / on，还是猜的。

## 实测（用户同意后，qwen3.8-flash，共 14 个请求）

| 写法 | 结果 |
|---|---|
| 不加字段 | 思考（简单题 125 token） |
| `reasoning.effort: none` | 不思考（0 token，0.5 秒） |
| `enable_thinking: false` | 不思考（0 token，0.5 秒） |
| `reasoning.effort: low / medium / high` | 都思考，长度差不多（中等难度的题 925 / 1068 / 1055 token） |
| `enable_thinking: true` + `thinking_budget: 300 / 4000` | 都思考，300 没卡住（807 token），4000 是 1318 |

都是 200；顶层的 `enable_thinking`、`thinking_budget` 不报错。也就是说百炼的 /responses 上现在只有开和关真的管用。

## 用户定：照样给五档

问用户「只给开关」还是「照样给五档」还是「自动改走 Chat」，用户选**照样给五档**。

- 表里加两条（放在「自己部署（OpenAI Responses）」前面）：百炼 + Responses 的 qwen3.8-flash（自动是关）、其他 Qwen3.8（自动是 max）。
- off：`enable_thinking: false` + `reasoning.effort: none`，退到只发 effort，再退到只发 enable_thinking，最后不加。
- low / medium / high / max：`enable_thinking: true` + `thinking_budget`（2048 / 8192 / 16384 / 32768，和 Chat 那条一样）+ `reasoning.effort`
  （max 发 high，xhigh 没测）；回 400 退到只发 effort，再退到只发 `enable_thinking: true`。
- `checked` 写了实测结果，不算猜的，回答完不会提醒「开关可能没起作用」。
- 翻译按设置发的字段（`responses_thinking_candidates`）不变。
- 以后百炼让 effort 或预算在 /responses 上起作用了，档位就自然有区别，不用改；要是用户觉得中间几档没用，再改成只给开关。
