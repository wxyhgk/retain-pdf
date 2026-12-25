# @retainpdf/quiz

题库和复习的规则：出题、校验、判分、排期、认书里的习题、存本机。不认识阅读页，材料是块和字，问模型、排公式、存东西都从端口进来；界面在 `frontend/packages/reader/src/quiz/`。

| 文件 | 管什么 |
| --- | --- |
| `src/prompt.ts` | 出题提示词全文。改了就把 `PROMPT_VERSION` 加一，每道题都记着是哪一版出的 |
| `src/material.ts` | 把书里的块切成给模型的材料，标出考哪几块 |
| `src/validate.ts` | 校验 AI 出的题：结构、答案、引文是不是真在书里、公式排不排得出来 |
| `src/generate.ts` | 出题；没过的连原因退回去重出，一共最多 3 轮 |
| `src/round.ts` | 做一道题的一轮：提示、再选一次、看答案、自己评 |
| `src/schedule.ts` | 什么时候再做（ts-fsrs，从作答记录重算） |
| `src/exercises.ts` | 认书里的习题，不用模型；认不出就是没有 |
| `src/store.ts` | `LearningStorePort` 和它的两个实现：本机 IndexedDB、内存（测试用） |

两个出口：`@retainpdf/quiz`，和单独的 `@retainpdf/quiz/schedule`（带着 ts-fsrs，用到复习才加载）。

题和作答现在只存在这个浏览器里（库名 `retainpdf-learning`）。以后存到后端，写一个新的 `LearningStorePort` 换上去就行。
