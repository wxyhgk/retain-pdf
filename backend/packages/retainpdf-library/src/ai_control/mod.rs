//! AI 控制树（2026-11-29，第一期）：三类 agent（自带的 `retainpdf`、`retainpdf-pi`，本机 agent 经 `retainpdf mcp`）用同一套工具。
//! 方案 docs/ops/planning/reader-ask/20261129-AI控制树.md，用户定的四处见 20261129-用户定：AI控制树.md。
//!
//! - 能做什么挂在一棵虚拟路径树上（借 retain-note 的控制面）：状态节点 `read`，动作节点 `invoke`（操作 ID + 参数）；
//!   `list` 一层一层看。节点只在这里登记一次（[`NODES`]）。
//! - 常用的几个动作另外以固定工具名给模型（快捷方式：`read_pages`、`search_book`、`view_page`、`remember`、`search_memories`），
//!   只是 `invoke` 的别名，名字、说明、参数 schema 和自带 agent 以前的一字一样（[`control_tools_view`]）。
//! - 读哪本书、谁在调由桥按连接登记的**控制会话**定（[`ControlCaller`]，在服务商领域的 `acp::control`），模型参数改不了。
//! - 给模型的话都在 `text` 里（出错也是：参数不对、书里没有，模型看了自己改）；调用方（三类 agent）原样转给模型。
//! - 改译文要用户确认（默认）：[`control_invoke_view`] 回 [`ControlInvoke::Confirm`]，路由层经桥问用户，同意了再改
//!   （[`control_revise_result`]）。写动作都记审计（[`audit`]）。
//! - 终端里的 agent（2026-12-03，命令行和接口给 AI 用第 4 步）：没有控制会话，拿 AI 专用密钥（或本机密钥）直接调。
//!   没有绑书（[`ControlCaller::unbound`]），书的节点要在参数里给 `document_id`（路由层按它找阅读任务）；工具另一套
//!   （[`control_tools_view`] 的 `unbound`：书的快捷方式多一个 `document_id`，另有 `list_books`）；要确认的动作不经桥问，
//!   靠 agent 自己调工具前的许可（用户定）。书库节点（[`library`]）两种都有。

mod book;
mod jobs;
mod library;
mod memories;

use std::io::Write;
use std::path::Path;

use retainpdf_api_base::error::AppError;
use retainpdf_jobs::JobQueries;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};

use crate::LibraryDeps;
use book::{Book, BookText, MAX_READ_PAGES, MAX_SEARCH_LIMIT};

pub use jobs::{control_cancel_result, control_job_view, control_resume_result, control_translate, ControlJobCall, ControlTranslateRequest};

/// 节点的版本（声明改了就加一；`list` 报出来）。
const VERSION: u32 = 1;
/// 审计文件（数据目录下），超过这么大就滚动成 `.1`。
pub const AUDIT_FILE: &str = "ai/control-audit.jsonl";
const AUDIT_MAX_BYTES: u64 = 4 * 1024 * 1024;

/// 谁在调：桥登记控制会话时定的，模型改不了。
#[derive(Debug, Clone, Default)]
pub struct ControlCaller {
    /// 哪个 agent（`retainpdf`、`retainpdf-pi`、`claude-code`……），记忆的 `agent_id`、审计用。
    pub agent_id: String,
    /// 这次会话的书（阅读页的任务，合并阅读的虚拟任务也行）；没有就没有 `/book`。
    pub job_id: Option<String>,
    pub document_id: Option<String>,
    pub conversation_id: Option<String>,
    /// 终端里的 agent（没有控制会话）：书不由会话定，用书的节点要在参数里给 `document_id`；要确认的动作不经桥问。
    pub unbound: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Kind {
    State,
    Action,
}

/// 节点用不用书。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum BookUse {
    No,
    /// 要一本书（`/book/...`）：会话的书，终端里是参数 `document_id`。
    Required,
    /// 可以带一本书（记忆的书层）。
    Optional,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Access {
    Read,
    Write,
}

/// 快捷方式：一个固定的工具名，参数 schema 和说明照自带 agent 以前的。
struct Shortcut {
    name: &'static str,
    description: &'static str,
    schema: fn() -> Value,
    /// ACP 工具卡片的 kind。
    acp_kind: &'static str,
    /// 只给终端里的 agent（阅读页提问的工具和自带 agent 一字一样，不加新的）。
    unbound_only: bool,
}

struct Node {
    path: &'static str,
    kind: Kind,
    /// 操作 ID（动作用它 `invoke`；状态节点也有，审计里写它）。
    op: &'static str,
    access: Access,
    book: BookUse,
    /// 写动作要用户确认（提问设置能关）。
    confirm: bool,
    description: &'static str,
    /// 动作的参数 schema（快捷方式的那份就是它）。
    schema: Option<fn() -> Value>,
    shortcut: Option<Shortcut>,
}

fn read_pages_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "pages": {"type": "array", "items": {"type": "integer", "minimum": 1}, "minItems": 1, "maxItems": MAX_READ_PAGES,
                      "description": "页码列表，从 1 开始"},
            "side": {"type": "string", "enum": ["both", "source", "translated"], "description": "要原文、译文还是都要，默认 both"},
        },
        "required": ["pages"],
        "additionalProperties": false,
    })
}

fn search_book_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "query": {"type": "string", "description": "要找的字或词"},
            "limit": {"type": "integer", "minimum": 1, "maximum": MAX_SEARCH_LIMIT,
                      "description": format!("最多回几条，默认 {}", book::DEFAULT_SEARCH_LIMIT)},
        },
        "required": ["query"],
        "additionalProperties": false,
    })
}

fn view_page_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "page": {"type": "integer", "minimum": 1, "description": "原文 PDF 的页码，从 1 开始"},
            "side": {"type": "string", "enum": ["source", "translated"], "description": "原文页还是译文页，默认 source"},
        },
        "required": ["page"],
        "additionalProperties": false,
    })
}

fn remember_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "text": {"type": "string", "maxLength": memories::MAX_MEMORY_CHARS, "description": "要记的一件事"},
            "scope": {"type": "string", "enum": ["user", "book"],
                      "description": "user：关于用户（偏好、背景、回答风格）；book：关于正在读的这本书（读到哪、术语、结论）"},
            "category": {"type": "string", "enum": memories::CATEGORIES, "description": "类别，默认 other"},
            "replaces": {"type": "string", "description": "要替代的旧记忆编号（mem-…），可选"},
        },
        "required": ["text", "scope"],
        "additionalProperties": false,
    })
}

fn search_memories_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "query": {"type": "string", "description": "要找的字或词"},
            "scope": {"type": "string", "enum": ["user", "book", "all"], "description": "查哪一层，默认 all（书层只查这本书）"},
            "limit": {"type": "integer", "minimum": 1, "maximum": memories::MAX_SEARCH_LIMIT,
                      "description": format!("最多几条，默认 {}", memories::DEFAULT_SEARCH_LIMIT)},
        },
        "required": ["query"],
        "additionalProperties": false,
    })
}

fn revise_schema() -> Value {
    json!({
        "type": "object",
        "properties": {
            "item_id": {"type": "string", "description": "块编号，read_pages、search_book 结果里方括号中的那个，例如 p012-b0003"},
            "new_text": {"type": "string", "description": "新译文，整块替换；行内公式照原样写 $...$"},
            "expected_old_text": {"type": "string", "description": "你读到的旧译文（read_pages 里这一块的译文）"},
            "reason": {"type": "string", "description": "为什么改（一句话，记进修订历史）"},
        },
        "required": ["item_id", "new_text", "expected_old_text"],
        "additionalProperties": false,
    })
}

const NODES: &[Node] = &[
    Node {
        path: "/book/overview",
        kind: Kind::State,
        op: "book.overview",
        access: Access::Read,
        book: BookUse::Required,
        confirm: false,
        description: "这本书的页数和两级以内的目录（标题、译文、页码）",
        schema: None,
        shortcut: None,
    },
    Node {
        path: "/book/status",
        kind: Kind::State,
        op: "book.status",
        access: Access::Read,
        book: BookUse::Required,
        confirm: false,
        description: "这本书有文字的页数、块数、已有译文的块数",
        schema: None,
        shortcut: None,
    },
    Node {
        path: "/book/read-pages",
        kind: Kind::Action,
        op: "book.read_pages",
        access: Access::Read,
        book: BookUse::Required,
        confirm: false,
        description: "一次读书的几页（最多 5 页）：每页每一块的块编号、类型、原文和译文",
        schema: Some(read_pages_schema),
        shortcut: Some(Shortcut {
            name: "read_pages",
            description: "一次读书的几页（最多 5 页）：每页每一块的块编号、类型、原文和译文（按阅读顺序，页眉页脚页码不算）。\
页码是原文 PDF 的页码，从 1 开始（和阅读页显示的一样）。要读的页一次给全，别一页一页地调。\
side 只要原文（source）或只要译文（translated）时给，默认都要。",
            schema: read_pages_schema,
            acp_kind: "read",
            unbound_only: false,
        }),
    },
    Node {
        path: "/book/search",
        kind: Kind::Action,
        op: "book.search",
        access: Access::Read,
        book: BookUse::Required,
        confirm: false,
        description: "在整本书的原文和译文里找字",
        schema: Some(search_book_schema),
        shortcut: Some(Shortcut {
            name: "search_book",
            description: "在整本书的原文和译文里找字（不分大小写；空格隔开的几个词都要出现在同一块里）。\
每条命中带页码、所在的节、整块原文和译文，一般够直接回答，不用再读页。\
不知道在哪页时用；一个词找不到再换原文或译文的说法试一次。",
            schema: search_book_schema,
            acp_kind: "search",
            unbound_only: false,
        }),
    },
    Node {
        path: "/book/page-image",
        kind: Kind::Action,
        op: "book.page_image",
        access: Access::Read,
        book: BookUse::Required,
        confirm: false,
        description: "看一页的图（JPEG），原文页或排好的译文页",
        schema: Some(view_page_schema),
        shortcut: Some(Shortcut {
            name: "view_page",
            description: "看一页的图（JPEG）：只在公式、图、表的文字读不清，或者要核对排版时用；图很占篇幅。\
side=source 看原文页（默认），side=translated 看排好的译文页。",
            schema: view_page_schema,
            acp_kind: "fetch",
            unbound_only: false,
        }),
    },
    Node {
        path: "/book/revise-translation",
        kind: Kind::Action,
        op: "book.revise_translation",
        access: Access::Write,
        book: BookUse::Required,
        confirm: true,
        description: "改这本书里一个块的译文，记成 AI 改的（修订历史里能看到、能撤回）。默认先问用户，用户同意了才改；\
expected_old_text 填你读到的那句译文，期间被改过就不写，回当前译文让你重新判断。新译文要过和人工修改同一套检查（公式、术语、占位符）。\
改之前先跟用户说清楚改哪里、为什么",
        schema: Some(revise_schema),
        shortcut: None,
    },
    Node {
        path: "/memories/remember",
        kind: Kind::Action,
        op: "memories.remember",
        access: Access::Write,
        book: BookUse::Optional,
        confirm: false,
        description: "把关于用户或这本书的一件事记下来，以后的对话都能用",
        schema: Some(remember_schema),
        shortcut: Some(Shortcut {
            name: "remember",
            description: "把关于用户或这本书的一件事记下来，以后的对话都能用（用户能看到「已记住」，也能撤销）。\
只记用户明说的偏好、背景、对回答的要求，和跟用户一起定下的术语译法、结论、读到哪；\
不记书的内容本身，不记密钥、密码和别的隐私。一条一件事，写成「用户……」或「这本书……」。\
和已有的记忆矛盾或要更新时，用 replaces 给旧记忆的编号（[mem-…]），不要再记一条重复的。",
            schema: remember_schema,
            acp_kind: "other",
            unbound_only: false,
        }),
    },
    Node {
        path: "/memories/search",
        kind: Kind::Action,
        op: "memories.search",
        access: Access::Read,
        book: BookUse::Optional,
        confirm: false,
        description: "查之前记下的记忆和以前对话的摘要",
        schema: Some(search_memories_schema),
        shortcut: Some(Shortcut {
            name: "search_memories",
            description: "查之前记下的记忆（关于用户的、关于这本书的），系统提示词里没列全或要找某件事时用；\
scope=all 时也查以前对话的摘要（副对话的结论、压缩了的旧对话），想知道以前聊过什么也用它。\
空格隔开的几个词都要在同一条里；找不到换个说法再试一次。",
            schema: search_memories_schema,
            acp_kind: "search",
            unbound_only: false,
        }),
    },
    Node {
        path: "/settings/memory",
        kind: Kind::State,
        op: "settings.memory",
        access: Access::Read,
        book: BookUse::No,
        confirm: false,
        description: "用户开没开「让 AI 使用记忆」（AI 只能看，不能改）",
        schema: None,
        shortcut: None,
    },
    Node {
        path: "/settings/confirm-edits",
        kind: Kind::State,
        op: "settings.confirm_edits",
        access: Access::Read,
        book: BookUse::No,
        confirm: false,
        description: "改译文前要不要先问用户（AI 只能看，不能改）",
        schema: None,
        shortcut: None,
    },
    // 书库（2026-12-03）：不给删书（书没有回收站，用户定）。
    Node {
        path: "/library/books",
        kind: Kind::Action,
        op: "library.list_books",
        access: Access::Read,
        book: BookUse::No,
        confirm: false,
        description: "列书库里的书（书名、document_id、页数、有没有译文、阅读状态、标签），能按书名搜、按标签和阅读状态筛",
        schema: Some(library::list_books_schema),
        shortcut: Some(Shortcut {
            name: "list_books",
            description: "列 RetainPDF 书库里的书：每本给书名、document_id、页数、有没有译文、阅读状态、标签。\
读一本书的工具（read_pages、search_book、view_page）都要 document_id，先用它找。query 按书名或原文件名搜；\
要在所有书的正文里找字用 control_invoke library.search。",
            schema: library::list_books_schema,
            acp_kind: "search",
            unbound_only: true,
        }),
    },
    Node {
        path: "/library/book",
        kind: Kind::Action,
        op: "library.get_book",
        access: Access::Read,
        book: BookUse::No,
        confirm: false,
        description: "看一本书的详情：原文件、作者、年份、DOI、有没有译文、阅读状态、标签、笔记条数",
        schema: Some(library::get_book_schema),
        shortcut: None,
    },
    Node {
        path: "/library/search",
        kind: Kind::Action,
        op: "library.search",
        access: Access::Read,
        book: BookUse::No,
        confirm: false,
        description: "在书库所有书的原文和译文里找字，每条命中带书名、document_id、页码",
        schema: Some(library::search_library_schema),
        shortcut: None,
    },
    Node {
        path: "/library/tags",
        kind: Kind::State,
        op: "library.tags",
        access: Access::Read,
        book: BookUse::No,
        confirm: false,
        description: "书库里的标签（tag_id、名字、几本书）；标签由用户建，AI 只能给书打已有的",
        schema: None,
        shortcut: None,
    },
    Node {
        path: "/library/update-book",
        kind: Kind::Action,
        op: "library.update_book",
        access: Access::Write,
        book: BookUse::No,
        confirm: false,
        description: "改一本书的书名、阅读状态、标签（标签整组替换）。改之前先跟用户说清楚改成什么",
        schema: Some(library::update_book_schema),
        shortcut: None,
    },
    Node {
        path: "/library/notes",
        kind: Kind::Action,
        op: "library.list_notes",
        access: Access::Read,
        book: BookUse::No,
        confirm: false,
        description: "列一本书的阅读页笔记（页码、原文还是译文、内容、摘的字）",
        schema: Some(library::list_notes_schema),
        shortcut: None,
    },
    Node {
        path: "/library/add-note",
        kind: Kind::Action,
        op: "library.add_note",
        access: Access::Write,
        book: BookUse::No,
        confirm: false,
        description: "给一本书的某一页加一条笔记（用户在阅读页能看到、能删）。只在用户要你记的时候记",
        schema: Some(library::add_note_schema),
        shortcut: None,
    },
    // 任务（2026-12-26，指哪翻哪）：按 AI 的页数额度记账，超了挂着等用户同意；不给同意、删除。
    Node {
        path: "/jobs/translate",
        kind: Kind::Action,
        op: "jobs.translate",
        access: Access::Write,
        book: BookUse::No,
        confirm: false,
        description: "翻译一本书里指到的那些页（几页、一章、整本），用户在 RetainPDF 里能看到。会花用户的钱：只在用户要你翻的时候用，只交用户指到的页。\
只改一两段的译文不用它，用 book.revise_translation",
        schema: Some(jobs::translate_schema),
        shortcut: None,
    },
    Node {
        path: "/jobs/list",
        kind: Kind::Action,
        op: "jobs.list",
        access: Access::Read,
        book: BookUse::No,
        confirm: false,
        description: "列翻译、识别任务（新的在前）：编号、书名、状态",
        schema: Some(jobs::list_schema),
        shortcut: None,
    },
    Node {
        path: "/jobs/show",
        kind: Kind::Action,
        op: "jobs.show",
        access: Access::Read,
        book: BookUse::No,
        confirm: false,
        description: "看一个任务：状态、做到哪了、为什么失败",
        schema: Some(jobs::job_schema),
        shortcut: None,
    },
    Node {
        path: "/jobs/wait",
        kind: Kind::Action,
        op: "jobs.wait",
        access: Access::Read,
        book: BookUse::No,
        confirm: false,
        description: "等一个任务做完，最多等一分钟，到时候还没完就回现在的进度（再调一次接着等）",
        schema: Some(jobs::wait_schema),
        shortcut: None,
    },
    Node {
        path: "/jobs/cancel",
        kind: Kind::Action,
        op: "jobs.cancel",
        access: Access::Write,
        book: BookUse::No,
        confirm: false,
        description: "取消排队或在跑的任务。只在用户要你停的时候用",
        schema: Some(jobs::job_schema),
        shortcut: None,
    },
    Node {
        path: "/jobs/resume",
        kind: Kind::Action,
        op: "jobs.resume",
        access: Access::Write,
        book: BookUse::No,
        confirm: false,
        description: "失败或取消的任务接着跑，做完的部分不重做。会接着花用户的钱，先跟用户说",
        schema: Some(jobs::job_schema),
        shortcut: None,
    },
];

// 返回给调用方的 -----------------------------------------------------------------------

/// 一次调用的结果：`text` 原样给模型；`summary`、`title` 是给用户看的工具卡片；出错也是 200 带 `is_error`（模型看了自己改）。
#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct ControlResultView {
    pub text: String,
    pub is_error: bool,
    /// 出错的种类：`invalid_input`（路径、参数不对）、`unavailable`（没有这个节点，或这次会话用不了）、
    /// `not_writable`、`rejected`（用户没同意）、`failed`（执行出错）。
    #[serde(skip_serializing_if = "Option::is_none")]
    pub code: Option<&'static str>,
    pub summary: String,
    pub title: String,
    /// `read` 的值、`list` 的子项（结构化的一份，给不想解析 `text` 的调用方）。
    #[serde(skip_serializing_if = "Option::is_none")]
    pub value: Option<Value>,
    /// 页图：调用方拿自己的密钥 GET 这个地址（JPEG），和 `text` 一起给模型看。
    #[serde(skip_serializing_if = "Option::is_none")]
    pub image: Option<ControlImageView>,
    /// 放进 ACP `tool_call_update` 的 `_meta.retainpdf`（`remember` 的 `{"memory": {...}}`）。
    #[serde(skip_serializing_if = "Option::is_none")]
    pub meta: Option<Value>,
}

#[derive(Debug, Clone, Serialize, PartialEq, Eq)]
pub struct ControlImageView {
    pub path: String,
    pub mime: &'static str,
}

impl ControlResultView {
    fn new(text: impl Into<String>, summary: impl Into<String>, title: impl Into<String>) -> Self {
        Self { text: text.into(), is_error: false, code: None, summary: summary.into(), title: title.into(), value: None, image: None, meta: None }
    }

    fn fail(code: &'static str, text: impl Into<String>, title: impl Into<String>) -> Self {
        let text = text.into();
        let summary = book::take_chars(&text, 200);
        Self { text, is_error: true, code: Some(code), summary, title: title.into(), value: None, image: None, meta: None }
    }

    fn from_book(result: BookText, title: String) -> Self {
        Self {
            code: result.is_error.then_some("invalid_input"),
            text: result.text,
            is_error: result.is_error,
            summary: result.summary,
            title,
            value: None,
            image: None,
            meta: None,
        }
    }
}

/// 给 agent 注册的一个工具（`GET /ai/control/tools`）。
#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct ControlToolView {
    pub name: &'static str,
    pub description: String,
    pub input_schema: Value,
    /// ACP 工具卡片的 kind（read / search / fetch / edit / other）。
    pub kind: &'static str,
    /// 快捷方式调的是哪个操作（`invoke` 的 `id`）；四个控制工具没有。
    #[serde(skip_serializing_if = "Option::is_none")]
    pub invokes: Option<&'static str>,
    pub read_only: bool,
}

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct ControlToolsView {
    pub version: u32,
    pub tools: Vec<ControlToolView>,
}

/// `GET /ai/control/tools?session=none`：终端里的 agent 要的那套工具（没有控制会话，2026-12-03）。
#[derive(Debug, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ControlToolsQuery {
    #[serde(default)]
    pub session: Option<String>,
}

impl ControlToolsQuery {
    pub fn unbound(&self) -> bool {
        self.session.as_deref().map(str::trim) == Some("none")
    }
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ControlPathInput {
    #[serde(default)]
    pub path: Option<String>,
    /// 终端里读 `/book/...` 时给：哪本书（路由层按它找阅读任务）；有控制会话时不看它。
    #[serde(default)]
    pub document_id: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ControlWriteInput {
    pub path: String,
    #[serde(default)]
    pub value: Value,
}

/// 这一问的出处（调用方从 ACP `_meta.retainpdf.selection` 取的，不是模型给的）：`remember` 记出处页。
#[derive(Debug, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ControlTurnInput {
    #[serde(default)]
    pub page: Option<u32>,
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct ControlInvokeInput {
    /// 操作 ID（`book.read_pages`）；快捷方式的名字（`read_pages`）也认。
    pub id: String,
    #[serde(default)]
    pub args: Value,
    #[serde(default)]
    pub turn: Option<ControlTurnInput>,
}

/// `invoke` 的几种结果：做完了；要先问用户（改译文）；要路由层接着做（任务，2026-12-26）。
#[derive(Debug)]
pub enum ControlInvoke {
    Done(ControlResultView),
    Confirm(ControlReviseRequest),
    Job(ControlJobCall),
}

/// 等用户确认的一次改译文。
#[derive(Debug, Clone)]
pub struct ControlReviseRequest {
    pub job_id: String,
    pub item_id: String,
    pub new_text: String,
    pub expected_old_text: String,
    pub reason: String,
    /// 确认卡片的标题（「改第 12 页的译文」）。
    pub title: String,
    /// 提问设置里「改译文前问我」开着没有；关着路由层直接改。
    pub ask_user: bool,
}

// 路径 -----------------------------------------------------------------------------

/// 规范的绝对路径：`/`，或 `/` 开头、段是小写字母开头的小写字母数字连字符；不许空段、尾斜线、`.`、`..`、百分号编码。
fn valid_path(path: &str) -> bool {
    if path == "/" {
        return true;
    }
    let Some(rest) = path.strip_prefix('/') else { return false };
    !rest.is_empty()
        && rest.split('/').all(|segment| {
            segment.chars().next().is_some_and(|first| first.is_ascii_lowercase())
                && segment.chars().all(|ch| ch.is_ascii_lowercase() || ch.is_ascii_digit() || ch == '-')
        })
}

fn visible(node: &Node, caller: &ControlCaller) -> bool {
    node.book != BookUse::Required || caller.job_id.is_some() || caller.unbound
}

/// 终端里调 `/book/...` 时这次调用的书还没定（没给 `document_id`，或这本书没有能读的内容）：回给模型怎么办。
fn unbound_book_missing(caller: &ControlCaller, title: String) -> Option<ControlResultView> {
    if !caller.unbound || caller.job_id.is_some() {
        return None;
    }
    Some(match caller.document_id.as_deref() {
        None => ControlResultView::fail("invalid_input", "要给 document_id（哪本书）：先用 list_books 查书编号。", title),
        Some(id) => ControlResultView::fail(
            "unavailable",
            format!("书 {id} 还没有能读的内容（没识别也没翻译完）。用 control_invoke library.get_book 看看这本书的情况。"),
            title,
        ),
    })
}

/// 路由层要不要先按 `document_id` 找这本书的阅读任务（终端里的调用）：`invoke` 的操作 ID 或快捷方式名、`read` 的路径用书时是。
pub fn control_uses_book(id_or_path: &str) -> bool {
    let id_or_path = id_or_path.trim();
    find_node(id_or_path).or_else(|| find_op(id_or_path)).is_some_and(|node| node.book != BookUse::No)
}

/// 终端里的调用把参数里的书定下来：`reading` 是路由层按 `document_id` 找的阅读任务（`GET /documents/:id/reading` 那一套）。
/// 没有这本书回给模型的话（`Some`）；有就填进 `caller`（没有能读的任务时 `job_id` 留空，节点会说）。
pub fn control_bind_book(caller: &mut ControlCaller, document_id: &str, reading: Result<Option<String>, AppError>) -> Option<ControlResultView> {
    let document_id = document_id.trim();
    match reading {
        Ok(job_id) => {
            caller.document_id = Some(document_id.to_string());
            caller.job_id = job_id;
            None
        }
        Err(AppError::NotFound(_)) => Some(ControlResultView::fail(
            "invalid_input",
            format!("书库里没有 document_id 为 {document_id} 的书：用 list_books 查书编号。"),
            format!("找书 {document_id}"),
        )),
        Err(error) => Some(ControlResultView::fail("failed", format!("读不到书 {document_id}（{error}）"), format!("找书 {document_id}"))),
    }
}

/// 一个节点给模型看的参数 schema：终端里用书的节点多一个 `document_id`（`/book/...` 必填，记忆可选）。
fn node_schema(node: &Node, unbound: bool) -> Option<Value> {
    let schema = node.schema.map(|schema| schema())?;
    Some(if unbound { with_document_id(schema, node.book) } else { schema })
}

fn with_document_id(mut schema: Value, book: BookUse) -> Value {
    let description = match book {
        BookUse::No => return schema,
        BookUse::Required => "哪本书：书编号（list_books 给的 document_id）",
        BookUse::Optional => "scope 是 book 时给：哪本书（list_books 给的 document_id）",
    };
    if let Some(properties) = schema.get_mut("properties").and_then(Value::as_object_mut) {
        // 放在最前面：模型先填书
        let mut ordered = serde_json::Map::new();
        ordered.insert("document_id".into(), json!({"type": "string", "description": description}));
        ordered.extend(std::mem::take(properties));
        *properties = ordered;
    }
    if book == BookUse::Required {
        if let Some(required) = schema.get_mut("required").and_then(Value::as_array_mut) {
            required.insert(0, json!("document_id"));
        } else {
            schema["required"] = json!(["document_id"]);
        }
    }
    schema
}

fn find_node(path: &str) -> Option<&'static Node> {
    NODES.iter().find(|node| node.path == path)
}

fn find_op(id: &str) -> Option<&'static Node> {
    NODES.iter().find(|node| node.op == id || node.shortcut.as_ref().is_some_and(|shortcut| shortcut.name == id))
}

fn kind_name(kind: Kind) -> &'static str {
    match kind {
        Kind::State => "state",
        Kind::Action => "action",
    }
}

// 四个操作 ---------------------------------------------------------------------------

/// `GET /ai/control/tools`：四个控制工具 + 快捷方式（三类 agent 开会话时取一次、照着注册）。
/// `unbound`：给终端里的 agent（没有控制会话，`?session=none`）——书的快捷方式多一个必填的 `document_id`，另有 `list_books`。
pub fn control_tools_view(unbound: bool) -> ControlToolsView {
    let path = json!({"type": "string", "description": "控制树里的绝对路径，从 / 开始（例如 /book、/book/overview）"});
    let list_description = if unbound {
        "看 RetainPDF 能做什么：列控制树里一个目录下的节点（不给 path 就是根 /）。每个节点写着是状态（用 control_read 读）\
还是动作（用 control_invoke 按操作 ID 调，带参数说明）。书库：list_books 找书拿 document_id；读一本书用 read_pages、search_book、view_page，\
都带 document_id，整本书的问题（评价、总结、讲讲这篇）先 control_read /book/overview（带 document_id）看页数和目录。\
翻译几页、一章：control_invoke jobs.translate 交，jobs.wait 等。"
    } else {
        "看 RetainPDF 能做什么：列控制树里一个目录下的节点（不给 path 就是根 /）。每个节点写着是状态（用 control_read 读）\
还是动作（用 control_invoke 按操作 ID 调，带参数说明）。读书不用先列：读页用 read_pages、搜书用 search_book、看页图用 view_page，\
整本书的问题（评价、总结、讲讲这篇）先 control_read /book/overview 看页数和目录；记忆用 remember、search_memories。\
书的内容不在本机文件里，不要去翻文件和目录。"
    };
    let read_schema = if unbound {
        json!({"type": "object", "properties": {
            "path": path,
            "document_id": {"type": "string", "description": "读 /book/... 时给：哪本书（list_books 给的 document_id）"},
        }, "required": ["path"], "additionalProperties": false})
    } else {
        json!({"type": "object", "properties": {"path": path}, "required": ["path"], "additionalProperties": false})
    };
    let invoke_description = if unbound {
        "调控制树里的一个动作：id 是 control_list 给的操作 ID（例如 book.revise_translation），args 照它的参数说明给；\
/book 下的动作在 args 里带 document_id。改东西的动作做之前先跟用户说清楚。\
用户要你动手翻译（翻这页、翻第几页、翻这一章、换个语气重翻）时，译文要写进书里，不要自己在回答里翻一大段：几页、一章用 id=jobs.translate，args={\"pages\": \"12-15\", \"instructions\": \"用户对译文的要求，没有就不给\"}，用户说精翻再加 \"engine\": \"agent\"，不用先读页；用户指定某个词怎么译、哪些词保留英文，加 glossary（source 原文、target 译法，保留英文就照抄 source），不写进 instructions；只改一两段用 book.revise_translation。刚才失败的要接着跑：jobs.list 找到它，用 jobs.resume，不要重新交。"
    } else {
        "调控制树里的一个动作：id 是 control_list 给的操作 ID（例如 book.revise_translation），args 照它的参数说明给。\
改译文默认先问用户，用户同意了才做。\
用户要你动手翻译（翻这页、翻第几页、翻这一章、换个语气重翻）时，译文要写进书里，不要自己在回答里翻一大段：几页、一章用 id=jobs.translate，args={\"pages\": \"12-15\", \"instructions\": \"用户对译文的要求，没有就不给\"}，用户说精翻再加 \"engine\": \"agent\"，不用先读页；用户指定某个词怎么译、哪些词保留英文，加 glossary（source 原文、target 译法，保留英文就照抄 source），不写进 instructions；只改一两段用 book.revise_translation。刚才失败的要接着跑：jobs.list 找到它，用 jobs.resume，不要重新交。"
    };
    let mut tools = vec![
        ControlToolView {
            name: "control_list",
            description: list_description.into(),
            input_schema: json!({"type": "object", "properties": {"path": path}, "additionalProperties": false}),
            kind: "read",
            invokes: None,
            read_only: true,
        },
        ControlToolView {
            name: "control_read",
            description: "读控制树里一个状态节点的当前值（路径从 control_list 来，例如 /book/overview）。".into(),
            input_schema: read_schema,
            kind: "read",
            invokes: None,
            read_only: true,
        },
        ControlToolView {
            name: "control_invoke",
            description: invoke_description.into(),
            input_schema: json!({"type": "object", "properties": {
                "id": {"type": "string", "description": "操作 ID"},
                "args": {"type": "object", "description": "参数"},
            }, "required": ["id"], "additionalProperties": false}),
            kind: "other",
            invokes: None,
            read_only: false,
        },
        ControlToolView {
            name: "control_write",
            description: "改控制树里一个状态节点的值。现在没有 AI 能改的状态节点（设置由用户在 RetainPDF 里改），会回 not_writable。".into(),
            input_schema: json!({"type": "object", "properties": {"path": path, "value": {}}, "required": ["path", "value"], "additionalProperties": false}),
            kind: "edit",
            invokes: None,
            read_only: false,
        },
    ];
    for node in NODES {
        if let Some(shortcut) = node.shortcut.as_ref().filter(|shortcut| unbound || !shortcut.unbound_only) {
            let schema = (shortcut.schema)();
            tools.push(ControlToolView {
                name: shortcut.name,
                description: shortcut.description.to_string(),
                input_schema: if unbound { with_document_id(schema, node.book) } else { schema },
                kind: shortcut.acp_kind,
                invokes: Some(node.op),
                read_only: node.access == Access::Read,
            });
        }
    }
    ControlToolsView { version: VERSION, tools }
}

/// `list(path)`：这一级的子项（目录和节点），这次会话看得到的。
pub fn control_list_view(caller: &ControlCaller, input: &ControlPathInput) -> ControlResultView {
    let path = input.path.as_deref().map(str::trim).filter(|path| !path.is_empty()).unwrap_or("/");
    let title = format!("看能做什么：{path}");
    if !valid_path(path) {
        return ControlResultView::fail("invalid_input", format!("路径 {path} 不对：要像 /book、/book/overview 这样，从 / 开始、小写字母开头。"), title);
    }
    if let Some(node) = find_node(path) {
        if !visible(node, caller) {
            return unavailable(path, title);
        }
        let entry = node_entry(node, caller.unbound);
        return ControlResultView { value: Some(json!([entry])), ..ControlResultView::new(node_line(node, caller.unbound), path.to_string(), title) };
    }
    let prefix = if path == "/" { "/".to_string() } else { format!("{path}/") };
    let mut dirs: Vec<String> = Vec::new();
    let mut leaves: Vec<&Node> = Vec::new();
    for node in NODES.iter().filter(|node| visible(node, caller)) {
        let Some(rest) = node.path.strip_prefix(&prefix) else { continue };
        match rest.split_once('/') {
            Some((dir, _)) => {
                let dir = format!("{prefix}{dir}");
                if !dirs.contains(&dir) {
                    dirs.push(dir);
                }
            }
            None => leaves.push(node),
        }
    }
    if dirs.is_empty() && leaves.is_empty() {
        return unavailable(path, title);
    }
    dirs.sort();
    leaves.sort_by_key(|node| node.path);
    let mut lines = vec![format!("{path} 下面：")];
    let mut entries = Vec::new();
    for dir in &dirs {
        lines.push(format!("- {dir}/（目录，用 control_list 再看）"));
        entries.push(json!({"path": dir, "kind": "directory"}));
    }
    for node in &leaves {
        lines.push(node_line(node, caller.unbound));
        entries.push(node_entry(node, caller.unbound));
    }
    ControlResultView { value: Some(Value::Array(entries)), ..ControlResultView::new(lines.join("\n"), format!("{path}：{} 项", dirs.len() + leaves.len()), title) }
}

fn unavailable(path: &str, title: String) -> ControlResultView {
    ControlResultView::fail("unavailable", format!("没有 {path}（或这次会话用不了，比如没有打开书）。从 control_list / 开始看。"), title)
}

fn node_line(node: &Node, unbound: bool) -> String {
    let what = match (node.kind, node.access) {
        (Kind::State, _) => "状态，用 control_read 读".to_string(),
        (Kind::Action, access) => {
            let shortcut = node.shortcut.as_ref().map(|shortcut| format!("；也可以直接用工具 {}", shortcut.name)).unwrap_or_default();
            let write = if access == Access::Write { if node.confirm { "，会改东西、先问用户" } else { "，会改东西" } } else { "" };
            format!("动作 {}{write}{shortcut}", node.op)
        }
    };
    let mut line = format!("- {}（{what}）：{}", node.path, node.description);
    if node.kind == Kind::Action && node.shortcut.is_none() {
        if let Some(schema) = node_schema(node, unbound) {
            line.push_str(&format!("\n  参数：{schema}"));
        }
    }
    line
}

fn node_entry(node: &Node, unbound: bool) -> Value {
    let mut entry = json!({
        "path": node.path,
        "kind": kind_name(node.kind),
        "id": node.op,
        "version": VERSION,
        "access": if node.access == Access::Write { "write" } else { "read" },
        "writable": false,
        "description": node.description,
    });
    if node.confirm {
        entry["confirm"] = json!(true);
    }
    if let Some(schema) = node_schema(node, unbound) {
        entry["input_schema"] = schema;
    }
    if let Some(shortcut) = &node.shortcut {
        entry["shortcut"] = json!(shortcut.name);
    }
    entry
}

/// 书的块（`reader/regions`）。合并阅读的虚拟任务也走这里。
fn load_regions(deps: &LibraryDeps<'_>, job_id: &str) -> Result<Value, AppError> {
    let view = JobQueries::new(deps.db, deps.data_root).reader_regions_view(job_id)?;
    serde_json::to_value(view).map_err(|error| AppError::internal(format!("reader regions: {error}")))
}

fn book_failed(error: &AppError, title: String) -> ControlResultView {
    ControlResultView::fail("failed", format!("读不到这本书的内容（{error}）"), title)
}

/// `read(path)`。
pub fn control_read_view(deps: &LibraryDeps<'_>, caller: &ControlCaller, input: &ControlPathInput) -> ControlResultView {
    let path = input.path.as_deref().map(str::trim).unwrap_or("");
    let title = format!("读 {path}");
    if !valid_path(path) {
        return ControlResultView::fail("invalid_input", format!("路径 {path} 不对：要像 /book/overview 这样，从 / 开始、小写字母开头。"), title);
    }
    let Some(node) = find_node(path).filter(|node| visible(node, caller)) else { return unavailable(path, title) };
    if node.kind != Kind::State {
        return ControlResultView::fail("invalid_input", format!("{path} 是动作，用 control_invoke 调（id {}）。", node.op), title);
    }
    if node.book == BookUse::Required {
        if let Some(view) = unbound_book_missing(caller, title.clone()) {
            return view;
        }
    }
    match node.op {
        "library.tags" => library::tags(deps, &title),
        "book.overview" | "book.status" => {
            let job_id = caller.job_id.as_deref().unwrap_or_default();
            let regions = match load_regions(deps, job_id) {
                Ok(regions) => regions,
                Err(error) => return book_failed(&error, title),
            };
            let book = Book::new(job_id, caller.document_id.as_deref(), &regions).with_sentences().with_pdf_pages(pdf_pages(deps, caller));
            if node.op == "book.overview" {
                let text = book.overview();
                let text = if text.is_empty() { "这本书还没有识别出文字（没有可读的块）。".to_string() } else { text };
                return ControlResultView { value: Some(json!({"pages": book.page_count(), "text": text})), ..ControlResultView::new(text.clone(), format!("{} 页", book.page_count()), title) };
            }
            let mut status = book_status(&regions, book.page_count());
            let mut text = format!(
                "这本书有文字的页 {} 页，{} 块，已有译文 {} 块。",
                status["pages"], status["blocks"], status["translated_blocks"]
            );
            if let Some((pdf, recognized)) = book.unrecognized_pages() {
                status["pdf_pages"] = json!(pdf);
                text.push_str(&format!("原文 PDF 共 {pdf} 页，识别过的是第 {recognized} 页，其余页还没识别。"));
            }
            ControlResultView { value: Some(status), ..ControlResultView::new(text.clone(), text, title) }
        }
        "settings.memory" => {
            let enabled = deps.db.ask_settings().map(|settings| settings.memory_enabled).unwrap_or(true);
            let text = if enabled { "「让 AI 使用记忆」开着。" } else { "用户关掉了「让 AI 使用记忆」，记忆的工具用不了。" };
            ControlResultView { value: Some(json!({"memory_enabled": enabled})), ..ControlResultView::new(text, text, title) }
        }
        "settings.confirm_edits" => {
            let confirm = confirm_edits(deps);
            let text = if confirm { "改译文前先问用户，用户同意了才改。" } else { "用户设成了改译文不用问，直接改（照样记进修订历史，能撤回）。" };
            ControlResultView { value: Some(json!({"confirm_agent_edits": confirm})), ..ControlResultView::new(text, text, title) }
        }
        _ => unavailable(path, title),
    }
}

fn book_status(regions: &Value, pages: i64) -> Value {
    let items: Vec<&Value> = regions.get("items").and_then(Value::as_array).into_iter().flatten().collect();
    let translated = items
        .iter()
        .filter(|item| {
            item.get("translated_block_text").and_then(Value::as_str).is_some_and(|text| !text.trim().is_empty())
                || item.pointer("/translated/text").and_then(Value::as_str).is_some_and(|text| !text.trim().is_empty())
        })
        .count();
    json!({"pages": pages, "blocks": items.len(), "translated_blocks": translated})
}

/// 原文 PDF 的页数（书的记录）；没有书、读不到为 None。
fn pdf_pages(deps: &LibraryDeps<'_>, caller: &ControlCaller) -> Option<i64> {
    let document_id = caller.document_id.as_deref().filter(|id| !id.is_empty())?;
    deps.db.get_document(document_id).ok().map(|document| i64::from(document.page_count))
}

/// 提问设置里「改译文前问我」：没存过、读不了都当开着。
fn confirm_edits(deps: &LibraryDeps<'_>) -> bool {
    deps.db.ask_settings().map(|settings| settings.confirm_agent_edits).unwrap_or(true)
}

/// `write(path, value)`：第一期没有 AI 能改的状态节点。
pub fn control_write_view(caller: &ControlCaller, input: &ControlWriteInput) -> ControlResultView {
    let path = input.path.trim();
    let title = format!("改 {path}");
    if !valid_path(path) {
        return ControlResultView::fail("invalid_input", format!("路径 {path} 不对。"), title);
    }
    match find_node(path).filter(|node| visible(node, caller)) {
        None => unavailable(path, title),
        Some(node) if node.kind == Kind::Action => {
            ControlResultView::fail("invalid_input", format!("{path} 是动作，用 control_invoke 调（id {}）。", node.op), title)
        }
        Some(_) => ControlResultView::fail("not_writable", format!("{path} AI 只能读，不能改（设置由用户在 RetainPDF 里改）。"), title),
    }
}

/// 工具卡片的标题（照自带 agent 以前的 `tool_title`、记忆的 `describe`）。
fn invoke_title(node: Option<&Node>, args: &Value) -> String {
    let text = |key: &str| match args.get(key) {
        Some(Value::String(text)) => text.clone(),
        None | Some(Value::Null) => String::new(),
        Some(other) => other.to_string(),
    };
    match node.map(|node| node.op) {
        Some("book.read_pages") => {
            let pages: Vec<String> = match args.get("pages") {
                Some(Value::Array(pages)) => pages.iter().take(MAX_READ_PAGES).map(json_word).collect(),
                _ => vec![args.get("page").map(json_word).unwrap_or_else(|| "None".into())],
            };
            format!("读第 {} 页", pages.join("、"))
        }
        Some("book.search") => format!("在书里找「{}」", book::take_chars(&text("query"), 40)),
        Some("book.page_image") => {
            let page = args.get("page").map(json_word).unwrap_or_else(|| "None".into());
            format!("看第 {page} 页的{}图", if text("side") == "translated" { "译文" } else { "原文" })
        }
        Some("memories.remember") => format!("记住：{}", book::take_chars(text("text").trim(), 60)),
        Some("memories.search") => format!("查记忆「{}」", book::take_chars(&text("query"), 40)),
        Some("book.revise_translation") => "改一条译文".into(),
        Some("library.list_books") => match text("query").trim() {
            "" => "列书库里的书".into(),
            query => format!("在书库里找书「{}」", book::take_chars(query, 40)),
        },
        Some("library.get_book") => format!("看书 {}", text("document_id")),
        Some("library.search") => format!("在书库里找「{}」", book::take_chars(&text("query"), 40)),
        Some("library.update_book") => format!("改书 {}", text("document_id")),
        Some("library.list_notes") => format!("看书 {} 的笔记", text("document_id")),
        Some("library.add_note") => format!("给第 {} 页加笔记", args.get("page").map(json_word).unwrap_or_else(|| "?".into())),
        Some("jobs.translate") => match text("pages").trim() {
            "" => "交翻译".into(),
            pages if pages.eq_ignore_ascii_case("all") => "翻译整本".into(),
            pages => format!("翻译第 {} 页", book::take_chars(pages, 40)),
        },
        Some("jobs.list") => "看有哪些任务".into(),
        Some("jobs.show") => format!("看任务 {}", text("job_id")),
        Some("jobs.wait") => format!("等任务 {}", text("job_id")),
        Some("jobs.cancel") => format!("取消任务 {}", text("job_id")),
        Some("jobs.resume") => format!("接着跑任务 {}", text("job_id")),
        Some(op) => op.to_string(),
        None => "调用".into(),
    }
}

fn json_word(value: &Value) -> String {
    match value {
        Value::String(text) => text.clone(),
        Value::Null => "None".into(),
        other => other.to_string(),
    }
}

/// `invoke(id, args)`。读的直接做完；改译文回 [`ControlInvoke::Confirm`]（路由层问用户、再调 [`control_revise_result`]）。
pub fn control_invoke_view(deps: &LibraryDeps<'_>, caller: &ControlCaller, input: &ControlInvokeInput) -> ControlInvoke {
    let node = find_op(input.id.trim());
    let title = invoke_title(node, &input.args);
    let Some(node) = node.filter(|node| visible(node, caller)) else {
        return ControlInvoke::Done(ControlResultView::fail(
            "unavailable",
            format!("没有操作 {}（或这次会话用不了，比如没有打开书）。用 control_list 看有哪些。", input.id.trim()),
            title,
        ));
    };
    if node.kind != Kind::Action {
        return ControlInvoke::Done(ControlResultView::fail("invalid_input", format!("{} 是状态，用 control_read 读 {}。", node.op, node.path), title));
    }
    let mut args = if input.args.is_null() { json!({}) } else { input.args.clone() };
    if !args.is_object() {
        return ControlInvoke::Done(ControlResultView::fail("invalid_input", "args 要是一个对象（JSON object）。", title));
    }
    if caller.unbound && node.book != BookUse::No {
        // 书由路由层按它定好了（caller）；节点自己的参数里没有它
        if let Some(args) = args.as_object_mut() {
            args.remove("document_id");
        }
    }
    if node.book == BookUse::Required {
        if let Some(view) = unbound_book_missing(caller, title.clone()) {
            return ControlInvoke::Done(view);
        }
    }
    let job_id = caller.job_id.as_deref().unwrap_or_default();
    let with_book = |work: &dyn Fn(&Book<'_>) -> ControlResultView| -> ControlResultView {
        match load_regions(deps, job_id) {
            Ok(regions) => work(&Book::new(job_id, caller.document_id.as_deref(), &regions).with_sentences().with_pdf_pages(pdf_pages(deps, caller))),
            Err(error) => book_failed(&error, title.clone()),
        }
    };
    let done = match node.op {
        "book.read_pages" => with_book(&|book| ControlResultView::from_book(book.read_pages(&args), title.clone())),
        "book.search" => with_book(&|book| ControlResultView::from_book(book.search(&args), title.clone())),
        "book.page_image" => with_book(&|book| match book.page_image(&args) {
            Ok(image) => ControlResultView {
                image: Some(ControlImageView { path: image.path, mime: "image/jpeg" }),
                ..ControlResultView::new(format!("{}的图（宽 {} 像素）。", image.label, book::PAGE_IMAGE_WIDTH), format!("{}的图", image.label), title.clone())
            },
            Err(error) => ControlResultView::from_book(error, title.clone()),
        }),
        "memories.remember" => {
            let page = input.turn.as_ref().and_then(|turn| turn.page).filter(|page| *page >= 1);
            let result = memories::remember(deps, caller, &args, page);
            let mut view = ControlResultView::from_book(result.text, title.clone());
            view.meta = result.meta;
            audit(deps.data_root, caller, node.op, if view.is_error { "failed" } else { "done" });
            view
        }
        "memories.search" => ControlResultView::from_book(memories::search(deps, caller, &args).text, title.clone()),
        "book.revise_translation" => return revise_request(deps, caller, &args, title),
        "jobs.translate" => return jobs::translate(deps, caller, &args, &title),
        "jobs.wait" => return jobs::wait(&args, &title),
        "jobs.cancel" => return jobs::cancel(deps, caller, &args, &title),
        "jobs.resume" => return jobs::resume(deps, caller, &args, &title),
        "jobs.list" => jobs::list(deps, &args, &title),
        "jobs.show" => jobs::show(deps, &args, &title),
        "library.list_books" => library::list_books(deps, &args, &title),
        "library.get_book" => library::get_book(deps, &args, &title),
        "library.search" => library::search(deps, &args, &title),
        "library.update_book" => library::update_book(deps, caller, &args, &title),
        "library.list_notes" => library::list_notes(deps, &args, &title),
        "library.add_note" => library::add_note(deps, caller, &args, &title),
        _ => ControlResultView::fail("unavailable", format!("没有操作 {}。", node.op), title.clone()),
    };
    ControlInvoke::Done(done)
}

fn revise_request(deps: &LibraryDeps<'_>, caller: &ControlCaller, args: &Value, title: String) -> ControlInvoke {
    let fail = |text: String| {
        audit(deps.data_root, caller, "book.revise_translation", "invalid_input");
        ControlInvoke::Done(ControlResultView::fail("invalid_input", text, title.clone()))
    };
    let string = |key: &str| args.get(key).and_then(Value::as_str).map(str::to_string);
    let Some(item_id) = string("item_id").map(|id| id.trim().to_string()).filter(|id| !id.is_empty()) else {
        return fail("缺参数 item_id（字符串，块编号，例如 p012-b0003）".into());
    };
    let Some(new_text) = string("new_text") else { return fail("缺参数 new_text（字符串）".into()) };
    if new_text.trim().is_empty() {
        return fail("new_text 是空的".into());
    }
    let Some(expected_old_text) = string("expected_old_text") else { return fail("缺参数 expected_old_text（字符串）".into()) };
    let job_id = caller.job_id.clone().unwrap_or_default();
    // 先核对这一块在不在这本书里：不在就不打扰用户
    let page = match load_regions(deps, &job_id) {
        Ok(regions) => {
            let book = Book::new(&job_id, caller.document_id.as_deref(), &regions).with_sentences();
            if !book.has_item(&item_id) {
                return fail(format!("这本书里没有块 {item_id}：用 read_pages 或 search_book 结果里方括号中的块编号。"));
            }
            book.item_page(&item_id)
        }
        Err(error) => return ControlInvoke::Done(book_failed(&error, title)),
    };
    let title = page.map(|page| format!("改第 {page} 页的译文")).unwrap_or_else(|| "改一条译文".into());
    ControlInvoke::Confirm(ControlReviseRequest {
        job_id,
        item_id,
        new_text,
        expected_old_text,
        reason: string("reason").unwrap_or_default(),
        title,
        // 终端里没有桥问用户：靠 agent 自己调工具前的许可（用户定）
        ask_user: !caller.unbound && confirm_edits(deps),
    })
}

/// 用户没同意（点了「不改」、关了窗、超时没点）。
pub fn control_revise_rejected(deps: &LibraryDeps<'_>, caller: &ControlCaller, request: &ControlReviseRequest) -> ControlResultView {
    audit(deps.data_root, caller, "book.revise_translation", "rejected");
    ControlResultView::fail(
        "rejected",
        "用户没有同意这次修改，没有写入。可以问问用户想怎么改，或者先不改。",
        request.title.clone(),
    )
}

/// 改完了（或被后端拒了）：照 `retainpdf mcp` 以前的 `revise_translation` 说给模型。`revision` 是改译文接口的返回（序列化的）。
pub fn control_revise_result(
    deps: &LibraryDeps<'_>,
    caller: &ControlCaller,
    request: &ControlReviseRequest,
    result: Result<Value, AppError>,
) -> ControlResultView {
    let title = request.title.clone();
    let view = match result {
        Ok(data) => {
            if data["changed"] == json!(false) {
                ControlResultView::new(format!("{}：新译文和原来一样，没有改动。", request.item_id), "没有改动", title)
            } else {
                let mut text = format!(
                    "已改好 {}，修订编号 {}。改错了可以在 RetainPDF 的修订历史里撤回。",
                    request.item_id,
                    data["revision"]["revision_id"].as_str().unwrap_or("?")
                );
                let warnings = issue_lines(&data["validation"]["issues"]);
                if !warnings.is_empty() {
                    text.push_str("\n检查提示（不挡写入）：\n");
                    text.push_str(&warnings);
                }
                ControlResultView::new(text, format!("已改好 {}", request.item_id), title)
            }
        }
        Err(error) => {
            let details = error_details(&error);
            let message = error.to_string();
            let text = match details["reason"].as_str().unwrap_or_default() {
                "text_mismatch" => format!(
                    "没有写入：这段译文在你读之后被改过。现在的译文是：\n{}\n请按现在的译文重新判断要不要改。",
                    details["current_translated_text"].as_str().unwrap_or("")
                ),
                "validation_failed" => format!("没有写入：新译文没过检查。\n{}", issue_lines(&details["validation"]["issues"])),
                "item_not_translatable" => "没有写入：这一块按规则保留原文（公式、代码之类），不能改译文。".to_string(),
                "job_running" => "没有写入：这本书正在翻译或排版，等它跑完再改。".to_string(),
                "read_only_job" | "translations_owned_by_another_job" => format!("没有写入：这个任务的译文不归它自己（{message}）。"),
                _ => format!("没有写入：{message}"),
            };
            ControlResultView::fail("failed", text, title)
        }
    };
    audit(deps.data_root, caller, "book.revise_translation", if view.is_error { "failed" } else { "done" });
    view
}

fn issue_lines(issues: &Value) -> String {
    issues
        .as_array()
        .map(|issues| {
            issues
                .iter()
                .map(|issue| {
                    format!(
                        "- [{}] {}：{}",
                        issue["severity"].as_str().unwrap_or("?"),
                        issue["kind"].as_str().unwrap_or("?"),
                        issue["message"].as_str().unwrap_or("")
                    )
                })
                .collect::<Vec<_>>()
                .join("\n")
        })
        .unwrap_or_default()
}

/// 错误里的稳定原因（`error.details.reason`）。
fn error_reason(error: &AppError) -> Option<&str> {
    match error {
        AppError::Reasoned { reason, .. } => Some(reason),
        AppError::DatabaseBusy { .. } => Some(retainpdf_api_base::error::DATABASE_BUSY),
        AppError::TranslationRevision { details, .. } => details.get("reason").and_then(Value::as_str),
        _ => None,
    }
}

fn error_details(error: &AppError) -> Value {
    match error {
        AppError::TranslationRevision { details, .. } => details.clone(),
        AppError::Reasoned { reason, extra, .. } => {
            let mut details = json!({"reason": reason});
            if let (Some(target), Value::Object(extra)) = (details.as_object_mut(), extra) {
                target.extend(extra.clone());
            }
            details
        }
        AppError::DatabaseBusy { .. } => json!({"reason": retainpdf_api_base::error::DATABASE_BUSY}),
        _ => json!({}),
    }
}

/// 审计：写动作每次一行（时间、请求编号、agent、操作、版本、结果），不记参数和结果正文。写不了就算了（不挡调用）。
pub fn audit(data_root: &Path, caller: &ControlCaller, op: &str, outcome: &str) {
    let path = data_root.join(AUDIT_FILE);
    let line = json!({
        "at": chrono_like_now(),
        "request_id": format!("ctl-{:016x}", fastrand::u64(..)),
        "agent_id": caller.agent_id,
        "job_id": caller.job_id,
        "op": op,
        "version": VERSION,
        "outcome": outcome,
    });
    let _ = (|| -> std::io::Result<()> {
        if let Some(parent) = path.parent() {
            std::fs::create_dir_all(parent)?;
        }
        if std::fs::metadata(&path).map(|meta| meta.len() > AUDIT_MAX_BYTES).unwrap_or(false) {
            std::fs::rename(&path, path.with_extension("jsonl.1"))?;
        }
        let mut file = std::fs::OpenOptions::new().create(true).append(true).open(&path)?;
        writeln!(file, "{line}")
    })();
}

fn chrono_like_now() -> String {
    retainpdf_core::models::domain::now_iso()
}

#[cfg(test)]
mod tests;
