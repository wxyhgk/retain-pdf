# retainpdf-translation-agent

RetainPDF 的翻译 agent：像人一样，看一整页的块（类别、大概位置、原文、上下文）再逐块翻译；只管翻准，不管排版。
排版由以后的重排 agent（`retainpdf-layout-agent`）负责，放不下的块用改稿要求交回这里。两边只靠 `contract.py` 的格式交接。

包里有两个 Python 包：

- `retainpdf_translation_agent`：核心（通读、按节翻、校验、审校、改稿），**只用标准库**，测试钉着；
- `retainpdf_translation_agent_engine`：接线（2026-11-20 拆包第 3 步从翻译包的 `workflow/` 挪来）。`agent_flow` 把翻译包准备好的
  逐页记录交给核心、结果写回，`agent_openai` 接 OpenAI 兼容服务，`identity` 给断点身份。它依赖翻译包（底座）和 requests，
  装的时候带 extra：`retainpdf-translation-agent[engine]`（流水线就这么依赖）。翻译包经引擎登记表
  `retainpdf_translation.workflow.engines` 按字符串加载它，翻译包不依赖这个包。接线的测试和翻译的测试在一起：
  `backend/pipeline/devtools/tests/translation/test_agent_flow.py`、`test_agent_openai.py`（要那里的 conftest 把产物目录指到临时目录）。

```python
from retainpdf_translation_agent import BlockInput, PageInput, RevisionRequest, TranslationAgent

agent = TranslationAgent(cache_dir=Path("cache"))         # 模型、密钥读 ANTHROPIC_MODEL / ANTHROPIC_API_KEY
results, info = agent.translate_page(PageInput(page_label="1", blocks=[...], document={...}))
fixed = agent.revise(page, [RevisionRequest("p001-b003", results["p001-b003"].translation, max_chars=40)])
```

整篇翻译用调度，带术语记忆和上下文包，写台账和进度，中断能接着跑：

```python
from retainpdf_translation_agent import DocumentRun, Glossary

glossary = Glossary()
glossary.add("layout element", "版面元素", reason="用户给的")             # 用户给的术语是锁定的
outcome = DocumentRun(agent, Path("state"), glossary=glossary).run(pages)  # pages: 按阅读顺序的 PageInput，带 chapter
outcome.status, outcome.results, outcome.glossary.tickets                  # done / stopped（额度用完等）、每块结果、歧义单
```

- `contract.py`：交接格式（`translation_agent.v1`）。只加不改，改了升版本。
- `agent.py`：一页一次请求，初译、重翻、改稿交回纯文本（每块一节，`@@ 块号` 开头，术语、例外、备注各一节；`parse_answer` / `format_answer`），通读、审校用 strict 工具调用交回；
  附必须交回的编号清单；不合格的块合成一次重翻；`revise` 按改稿要求改写；请求和回答可缓存。
  请求的系统提示带提示词缓存断点（各角色的系统提示一本书里逐字不变，连同前面的工具定义一起缓存）；`TranslationAgent(effort=…)`
  给初译、重翻、改稿发 `output_config.effort`（通读、审校强制用工具、本来就不思考，不发）。正式流程按任务的 thinking 换算
  （`agent_flow.agent_effort`，和 legacy 一样：off、auto 对 claude-haiku-5-5 都是 low）。
- 用户的要求（2026-12-26）：`TranslationAgent(instructions=…)`，在唯一的出口 `_call` 接到每个角色的系统提示后面；没给时请求一字不变，所以没升提示词版本号；
- `tools.py`：初译能调的只读工具（2026-11-19）：`search_book` 全书搜原文（带已有译文，中文在译文里搜）、`lookup_term` 查术语表完整条目和歧义单；
  `DocumentRun(tools=True)` 才开，一页最多 3 轮 8 次，交卷后的检查问题接在同一段对话里重交。只接 Anthropic 原生工具调用。
- `section.py`：按节翻译（第二版，2026-11-19，`DocumentRun(structure="section")`）：几页接成一份带段号的稿子（跨页的段落接好，公式、代码换占位），
  一节一次请求、模型只当译者（`SECTION_NARRATIVE_PROMPT`），按段号对回（同一编号写了几次以最后一次为准；抄回来的 § 行、没有汉字的英文说明去掉）、
  还原占位、查标记，漏的重交一次，不行的段退回逐块翻；合过的段切回各块。章号块（CHAPTER TWO、PART ONE）由程序换成「第二章」「第一部分」，不交给模型。
  原稿里引号括起来的 2–6 个词的说法由程序单列在请求里，让模型逐个判断是不是别的学科的固定术语（foot in the door 是「登门槛」，2026-11-20）。
  回答写到上限或最后一段没写完（`cut_paragraph`）的段重交；取术语按这一节所在的章（2026-11-20）。
  译者可以在译稿后附「@@ 新词」「@@ 梗概」：新词核实后记进术语表（缩写记中文全称），梗概按章传给后面的节；缩写也记「前文已出现」（`learn_section`，2026-11-20）。
  审校时带可疑标记的段附上提示（`section_flags`：推测、否定、句子、问句、数字个数对不上，偏短，译者附的「@@ 拿不准」；逐页的 `review.page_flags` 同一套）；`review_page(only=…)` 可只审这些段（2026-11-20）。
  两次都没交好的段退回逐块翻时只带前后各两段作上下文，配上术语、人名、文风（`fallback_page`，2026-11-20）。
  `review=True` 时整节对照原文审一次意思（只收意思类单子，不做文笔那一轮）。只管人文社科、通俗读物；正式流程 2026-11-19 起默认按节
  （`agent_flow.agent_structure`，`RETAIN_AGENT_STRUCTURE=page` 退回逐页），`DocumentRun` 自己的默认仍是逐页。
  见 `docs/ops/planning/translation-agent/20261119-按节翻译.md`、`20261119-按节翻译后的审校.md`。
- `checks.py` 的 `normalize_translation`（按节、逐页都走）：价格的 `$` 转义成 `\$`、直引号换中文引号；只有引注的块（作者、年份、页码）原样交回不算没翻（2026-11-20）。
  公式里末尾的句读后面又紧跟中文标点的去掉；`restore_formulas` 换回原文公式时，只差标点、间距、公式边界的不换（2026-12-11）。
- `rules.py`：人文社科、通俗读物的译者规则（意译重组、意思不增不减、习语、学科术语、名词腔、人名、不夹英文）和审校的两条，只写这一处，各角色的提示词从这里拼；例子用通用说法，不用在译书里的句子（2026-11-20）。
- `typography.py`：原文排版造成的误读，调度开头修掉（2026-11-19）：正文段落开头的章首小型大写（OCR 成全大写，"CATCH," HE CALLED）还原成句首大写。
- `checks.py`：逐块校验（漏交、空、`$` 成对（公式内容不和原文比）、引用和脚注标记、数字、没翻、截断）；术语校验（定好的译法、保留原文、缩写）；语气信号（表示保留的词、第一人称，只记 info 算指标）。
  判对判错的规则改了升 `CHECKS_VERSION`，
  正式流程据此不再沿用旧进度（请求缓存照用）。
- `memory.py`：术语表。条目有类别（术语、保留原文、缩写）、作用域（章）、状态（候选、审定、锁定）、版本；
  同一译法两块报过才升审定，两种译法打架记歧义单；同一章两处声明同词异义，加一条只管这一章的术语。程序抓"全称 (缩写)"。
- `context.py`：每页固定大小的上下文包（默认约 7000 token）：风格、术语、保留原文、缩写、相邻页、摘要，超了按顺序砍。
- `runner.py`：调度。逐页建上下文包、翻、把译者报的术语交给术语表（块要过校验、原文要有这个词），写 `pages/`、
  `glossary/vN.json`、`ledger.jsonl`、`progress.json`；`StopRun`（额度用完、密钥不对、一直限流、网络连不上；网络的是 `NetworkFailed`，2026-11-27 以前也报成限流，证书验证不过第一次就停）时保存进度停下。
- `reader.py`：翻译前通读。程序挑候选（反复出现的词组、专名）加全部标题和样张，一次请求定体裁、人名规则（理工保留原文、人文"中文译名（原文）"）、
  文风说明、全文统一的术语和人名、标题和目录的译法；`DocumentRun(read_first=True)` 用它。
- `review.py`：审校。每页正文类块交给审校只开问题单（错译、漏译添加、数字术语、不通顺、语气偏离），逐字引用原文译文，
  程序核对后只替换被指出的那段，错误和警告只许减少，括号里的原文（人名、书名第一次出现）不许删、不许添"其实""显然"这类词；
  理工类书 `DocumentRun(review=True)` 用它。单子先写理由再填 `must_fix`，`false` 是审校自己撤回、不改（2026-11-20，以前被逼着交单，七成是空单）。
- `rewrite.py`：编辑整块重写，程序裁判（长度、校验、术语、添词）。`polish=True` 时只改文笔（意思已经审过）。
- 人文社科、通俗读物的第二遍分两轮（`runner.split_review`，2026-11-19）：先 `review_page(accuracy_only=True)` 只审意思，
  再 `rewrite_page(polish=True)` 把译文当中文读、只改文笔。
- `units.py`：接续组（分栏、分页拆开的同一段）当一块翻：`merge_groups` 把各块合成一块（原文接成一整段、id 用组号），校验、重翻、审校、
  退回原文都按整段算，`split_units` 交回前才切回各块，切开以后不再逐块查；一组要么整段是译文，要么整段退回原文。
- `breaks.py`：接续组译文按原文各块的正文长度比例，在附近的中文标点处切回各块；不切开公式、脚注标记、行内代码。
  两块之间夹着独立公式的（`BlockInput.formula_before`，调用方填），合组时公式原文 `$$ … $$` 单独一行放在中间，
  切回时先在这个公式处切开、公式删掉（`split_at_formulas`），再按比例切。
- 重翻后还不合格的块状态是 `fallback_source`：不交没过校验的译文，显示原文、待人看。每块 `meta` 记模型、提示词版本、
  角色、术语表版本、`used_terms`、上下文包哈希。`TranslationAgent(models={"reviser": ...})` 按角色另指定模型。

只用标准库（调模型用 `urllib`），测试里钉着。测试：`python -m pytest backend/translation-agent/tests`（假模型，不发请求）。
真模型评测用测试系统 `backend/pipeline/devtools/agent_lab/`，实测记录在 `docs/ops/planning/translation-agent/`。
