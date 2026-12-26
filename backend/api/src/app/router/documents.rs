//! 书（文档）：一本 PDF 是一本书，同一本书的多个任务挂在它下面；书本身的文件；全文检索。

use crate::app::AppState;
use crate::routes::{ask_conversations, ask_threads, highlights, ink, library_data, notes, study_words, tags};

crate::endpoints! {
    state: AppState;
    owner: library;
    /// 书列表
    GET "/api/v1/documents" => library_data::list_documents_route, signed by(web, cli, agent);
    /// 一本书
    GET "/api/v1/documents/:document_id" => library_data::get_document_route, signed by(web, cli, agent);
    /// 改书的信息（书名、阅读状态）
    PATCH "/api/v1/documents/:document_id" => library_data::patch_document_route, signed by(web, cli, agent);
    /// 设书的标签（设成正好这几个）
    PUT "/api/v1/documents/:document_id/tags" => tags::set_document_tags_route, signed by(cli, agent);
    /// 删除一本书和它的任务
    DELETE "/api/v1/documents/:document_id" => library_data::delete_document_route, signed by(web);
    /// 哪些页已经有译文
    GET "/api/v1/documents/:document_id/translation-coverage" => library_data::get_document_translation_coverage_route, signed by(web);
    /// 阅读这本书该打开哪个任务（含合并阅读）；`version` 选译文版本
    GET "/api/v1/documents/:document_id/reading" => library_data::get_document_reading_route, signed by(web);
    /// 这本书的译文版本和当前版本
    GET "/api/v1/documents/:document_id/translation-versions" => library_data::list_document_translation_versions_route, signed by(web);
    /// 生成学习版：把一份翻好的译文按词典换进一部分英文词，做成单独的译文版本（不调模型）
    POST "/api/v1/documents/:document_id/study-version" => library_data::create_document_study_version_route, signed by(web);
    /// 把选的几页排成手机上看的单栏 PDF（手机版）。会调模型，花用户自己 key 的钱
    POST "/api/v1/documents/:document_id/phone-layouts" => library_data::create_document_phone_layout_route, signed by(none) [idempotent];
    /// 这本书做过的手机版，新的在前
    GET "/api/v1/documents/:document_id/phone-layouts" => library_data::list_document_phone_layouts_route, signed by(none);
    /// 记学习版的英文词：点了哪几次、见到了哪几处（重发不会重复记）
    POST "/api/v1/documents/:document_id/study-words/events" => study_words::record_study_words_route, signed by(web);
    /// 切换当前译文版本（null 回到自动：逐页取最新）
    PUT "/api/v1/documents/:document_id/translation-version" => library_data::set_document_translation_version_route, signed by(web);
    /// 给译文版本改名、隐藏或恢复
    PATCH "/api/v1/documents/:document_id/translation-versions/:version_id" => library_data::patch_document_translation_version_route, signed by(web);
    /// 书本身的文件清单：原文、封面、缩略图、原文页预览
    GET "/api/v1/documents/:document_id/files" => library_data::list_document_files_route, signed by(none);
    /// 取书的一个文件：source.pdf、cover.jpg、thumbnail.jpg
    GET "/api/v1/documents/:document_id/files/:name" => library_data::document_file_route, signed by(web);
    /// 原文某一页的预览图
    GET "/api/v1/documents/:document_id/files/pages/:page" => library_data::document_page_file_route, signed by(agent);
    /// 翻译这本书（建翻译任务，能复用已有的 OCR）
    POST "/api/v1/documents/:document_id/translate" => library_data::translate_document_route, signed by(web, cli, agent) [idempotent];
    /// 给这本书做 OCR
    POST "/api/v1/documents/:document_id/ocr" => library_data::ocr_document_route, signed by(web) [idempotent];
    /// 书的元信息建议（书名、作者……）
    GET "/api/v1/documents/:document_id/metadata-suggestions" => library_data::list_document_metadata_suggestions_route, signed by(web);
    /// 生成一条元信息建议
    POST "/api/v1/documents/:document_id/metadata-suggestions" => library_data::create_document_metadata_suggestion_route, signed by(web);
    /// 采用一条元信息建议
    POST "/api/v1/documents/:document_id/metadata-suggestions/:suggestion_id/apply" => library_data::apply_document_metadata_suggestion_route, signed by(web);
    /// 阅读页提问的问答记录：书上问过的地方（不带问答正文，画「?」用）
    GET "/api/v1/documents/:document_id/ask-threads" => ask_threads::list_ask_threads_route, signed by(web);
    /// 记一次提问（锚点、agent，可以连开头几条问答一起）
    POST "/api/v1/documents/:document_id/ask-threads" => ask_threads::create_ask_thread_route, signed by(web);
    /// 一次提问连同问答
    GET "/api/v1/documents/:document_id/ask-threads/:thread_id" => ask_threads::get_ask_thread_route, signed by(web);
    /// 改一次提问：整份换掉问答（每答完一轮写一次）、换 agent 或 ACP 会话编号
    PATCH "/api/v1/documents/:document_id/ask-threads/:thread_id" => ask_threads::patch_ask_thread_route, signed by(web);
    /// 删一次提问
    DELETE "/api/v1/documents/:document_id/ask-threads/:thread_id" => ask_threads::delete_ask_thread_route, signed by(web);
    /// 这本书的阅读页笔记（按页、页内纵坐标排；回收站里的不列）
    GET "/api/v1/documents/:document_id/notes" => notes::list_notes_route, signed by(web, cli, agent);
    /// 记一条笔记（钉在书页的一处：页、原文 / 译文、块、页内位置、选中的字；从哪个对话存的）
    POST "/api/v1/documents/:document_id/notes" => notes::create_note_route, signed by(web, cli, agent);
    /// 改一条笔记的正文、位置、是不是重点（带 `expected_revision` 时正文被别处改过就 409）
    PATCH "/api/v1/documents/:document_id/notes/:note_id" => notes::patch_note_route, signed by(web, cli, agent);
    /// 删一条笔记（进回收站）
    DELETE "/api/v1/documents/:document_id/notes/:note_id" => notes::delete_note_route, signed by(web, cli, agent);
    /// 一条笔记留着的旧正文（新的在前，只有开头几个字；最多 50 份）
    GET "/api/v1/documents/:document_id/notes/:note_id/versions" => notes::list_note_versions_route, signed by(web);
    /// 一份旧正文的全文（恢复就是用 PATCH 写回去）
    GET "/api/v1/documents/:document_id/notes/:note_id/versions/:version_id" => notes::get_note_version_route, signed by(web);
    /// 这本书的选中高亮（按页、第一个框的纵坐标排；回收站里的不列）
    GET "/api/v1/documents/:document_id/highlights" => highlights::list_highlights_route, signed by(web);
    /// 划一条高亮（原文 / 译文、页、这一页上的框、选中的字、颜色）
    POST "/api/v1/documents/:document_id/highlights" => highlights::create_highlight_route, signed by(web);
    /// 改一条高亮（现在只能标成重点、取消重点）
    PATCH "/api/v1/documents/:document_id/highlights/:highlight_id" => highlights::patch_highlight_route, signed by(web);
    /// 删一条高亮（进回收站）
    DELETE "/api/v1/documents/:document_id/highlights/:highlight_id" => highlights::delete_highlight_route, signed by(web);
    /// 这本书的手写笔迹（按页、画的时刻排；可以只要几页，一段一段取）
    GET "/api/v1/documents/:document_id/ink" => ink::list_ink_route, signed by(none);
    /// 存一批手写笔迹的改动（加、删，要么全成要么全不成；重发不会重复存）
    POST "/api/v1/documents/:document_id/ink/changes" => ink::change_ink_route, signed by(none);
    /// 这本书上问过的地方：所有阅读页提问对话里属于这本书、有页码的问（画书页上的「?」；全局的对话没有归属，多用户下关闭）
    GET "/api/v1/documents/:document_id/ask-messages" => ask_conversations::document_ask_messages_route, closed by(none);
    /// 这本书的任务历史
    GET "/api/v1/documents/:document_id/jobs" => library_data::list_document_jobs_route, signed by(web);
    /// 全文检索
    GET "/api/v1/search" => library_data::search_blocks_route, signed by(web, cli, agent);
    /// 把书库导出成给 AI 读的 Markdown 文件夹（`<数据目录>/books/`）；多用户版不开
    POST "/api/v1/book-folder/export" => library_data::export_book_folder_route, closed by(cli);
}
