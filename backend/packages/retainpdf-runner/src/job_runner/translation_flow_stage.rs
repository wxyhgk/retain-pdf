use std::path::{Path, PathBuf};

use anyhow::Result;

use crate::job_events::{
    cas_persist_job_with_resources, record_custom_runtime_event_with_resources,
};
use crate::models::domain::{
    job_stage_detail, job_stage_str, now_iso, JobRuntimeState, JobStage, JobStatusKind,
};
use crate::storage_paths::JobPaths;
use crate::storage_paths::TRANSLATION_CHECKPOINT_FILE_NAME;
use crate::worker_command::{build_worker_stage_command, RenderRefine, WorkerStageCommand};

use crate::job_runner::{
    clear_job_failure, execute_process_job, execute_process_job_stage, sync_runtime_state,
    ProcessRuntimeDeps, ProcessStageKind,
};

use crate::job_runner::stage_contract::{
    ensure_translations_dir_ready, ocr_ready_inputs_for_translation,
};

/// 跟着 OCR 翻（OCR 和翻译并行）时翻译阶段的输入：OCR 还在跑，整份文档还没有，路径是事先知道的。
pub(super) struct StreamingTranslationInputs {
    /// OCR 最后会写的整份归一化文档（`ocr/normalized/document.v1.json`），翻译收尾时用。
    pub(super) normalized_path: PathBuf,
    /// 上传的原文（OCR 子任务从它复制一份到任务目录；领域识别、断点指纹读它）。选了页的任务不跟着 OCR 翻
    /// （`ocr_streams_pages`），所以这里的整份上传和 OCR 文档一页一页对得上。
    pub(super) source_pdf_path: PathBuf,
    /// OCR 流式公布的目录（任务的 `ocr/`，清单在 `ocr/stream/`）。
    pub(super) ocr_stream_dir: PathBuf,
}

pub(super) struct TranslationStageResult {
    pub(super) rendered: bool,
    pub(super) job: JobRuntimeState,
    pub(super) source_pdf_path: PathBuf,
}

pub(super) fn record_ocr_child_finished(
    deps: &ProcessRuntimeDeps,
    parent_job: &JobRuntimeState,
    ocr_finished: &JobRuntimeState,
) {
    let ocr_finished_status = ocr_finished.status.clone();
    record_custom_runtime_event_with_resources(
        deps.persist.db.as_ref(),
        &deps.persist.data_root,
        &deps.persist.output_root,
        &parent_job.snapshot(),
        if matches!(ocr_finished_status, JobStatusKind::Failed) {
            "error"
        } else {
            "info"
        },
        "ocr_child_finished",
        format!("OCR 子任务结束，状态={:?}", ocr_finished_status),
        Some(serde_json::json!({
            "ocr_job_id": ocr_finished.job_id.clone(),
            "status": format!("{:?}", ocr_finished_status).to_ascii_lowercase(),
        })),
    );
}

/// `streaming`：跟着 OCR 翻（见 `StreamingTranslationInputs`）。这时不等 OCR 的产物。
pub(super) async fn run_translation_stage(
    deps: &ProcessRuntimeDeps,
    mut parent_job: JobRuntimeState,
    parent_job_paths: &JobPaths,
    streaming: Option<&StreamingTranslationInputs>,
    render_after: bool,
) -> Result<TranslationStageResult> {
    let (normalized_path, source_pdf_path, layout_json_path) = match streaming {
        Some(inputs) => (inputs.normalized_path.clone(), inputs.source_pdf_path.clone(), None),
        None => {
            let translate_inputs = ocr_ready_inputs_for_translation(&parent_job, &deps.persist.data_root)?;
            (
                translate_inputs.normalized_path,
                translate_inputs.source_pdf_path,
                translate_inputs.layout_json_path,
            )
        }
    };
    if !prepare_translation_stage(
        deps,
        &mut parent_job,
        parent_job_paths,
        &normalized_path,
        &source_pdf_path,
        layout_json_path.as_deref(),
        streaming.map(|inputs| inputs.ocr_stream_dir.as_path()),
    )? {
        // 这一行已经被另一个写入者推进到终态了(绝大多数情况是用户点了取消)。
        // 必须在这里就停住:再往下就是 spawn worker,而那会让一个已取消的任务
        // 继续烧钱,最后还被写成 failed。
        //
        // 把 DB 的真实状态带上去就够了——四个调用方无一例外只在
        // `Succeeded` 时才继续跑渲染,于是整条链自然收口。
        let persisted = deps.persist.db.get_job(&parent_job.job_id)?;
        return Ok(TranslationStageResult { job: persisted.into_runtime(), rendered: false, source_pdf_path });
    }
    // 两份 spec 仍各自独立。只在后续确实要排普通 PDF，并且运行资源已就绪时共用一个进程。
    let rendered = render_after && can_chain(deps, &parent_job);
    if rendered {
        let render = build_worker_stage_command(
            &deps.worker_command_runtime(),
            &parent_job.request_payload,
            parent_job_paths,
            WorkerStageCommand::Render {
                source_pdf_path: &source_pdf_path,
                translations_dir: &parent_job_paths.translated_dir,
                source_json_path: Some(&normalized_path),
                refine: RenderRefine::AfterTranslation,
                study_source_dir: None,
            },
        )?;
        let [_, command, flag, path] = render.as_slice() else { anyhow::bail!("unexpected render command") };
        anyhow::ensure!(command == "render-only" && flag == "--spec", "unexpected render command");
        parent_job.command.extend(["--then-render".to_string(), path.clone()]);
    }
    // 只有真正执行了最后一步的进程才能结算整个任务。
    let job =
        execute_process_job_stage(deps.clone(), parent_job, &[], if rendered { ProcessStageKind::Final } else { ProcessStageKind::Intermediate })
            .await;
    let job = job?;
    Ok(TranslationStageResult { rendered, job, source_pdf_path })
}

fn can_chain(deps: &ProcessRuntimeDeps, job: &JobRuntimeState) -> bool {
    use retainpdf_data::runtime_assets::{downloads_enabled, runtime_assets_status};
    let request = &job.request_payload;
    job.command.get(1).is_some_and(|s| s == "translate-only")
        && job.translation_engine() == "legacy"
        && matches!(request.translation.refine.as_str(), "" | "off")
        && request.render.phone.is_none()
        && request.render.study.is_none()
        && !std::env::var("RETAIN_INCREMENTAL_LAYOUT").is_ok_and(|s| s == "0")
        && (!downloads_enabled()
            || runtime_assets_status(&deps.persist.data_root, Some(&deps.config.project_root))
                .iter()
                .all(|asset| matches!(asset.state.as_str(), "ready" | "bundled")))
}

fn prepare_translation_stage(
    deps: &ProcessRuntimeDeps,
    parent_job: &mut JobRuntimeState,
    parent_job_paths: &JobPaths,
    normalized_path: &Path,
    source_pdf_path: &Path,
    layout_json_path: Option<&Path>,
    ocr_stream_dir: Option<&Path>,
) -> Result<bool> {
    let checkpoint_path = parent_job_paths
        .translated_dir
        .join(TRANSLATION_CHECKPOINT_FILE_NAME)
        .to_string_lossy()
        .to_string();
    parent_job
        .artifacts
        .get_or_insert_with(Default::default)
        .translation_checkpoint_json = Some(checkpoint_path);
    parent_job.command = build_worker_stage_command(
        &deps.worker_command_runtime(),
        &parent_job.request_payload,
        parent_job_paths,
        WorkerStageCommand::Translate {
            source_json_path: normalized_path,
            source_pdf_path,
            layout_json_path,
            ocr_stream_dir,
        },
    )?;
    parent_job.stage = Some(job_stage_str(JobStage::Translating).to_string());
    parent_job.stage_detail = Some(if ocr_stream_dir.is_some() {
        // 跟着 OCR 翻：这时 OCR 还在跑，默认那句"OCR 完成，开始翻译"不对
        "OCR 进行中，翻译跟着 OCR 开始".to_string()
    } else {
        job_stage_detail(JobStage::Translating).to_string()
    });
    parent_job.progress_current = None;
    parent_job.progress_total = None;
    parent_job.updated_at = now_iso();
    sync_runtime_state(parent_job);
    // CAS 而不是无条件覆盖写。`parent_job` 是这个 driver 在阶段开始时取的内存
    // 快照,它一直显示 Running;而取消走的是另一条独立的 CAS 写。整行盖下去就是
    // 一次 lost update:DB 里的 canceled 被复活成 running,随后 spawn 前那道
    // 「canceled 不要覆盖」的守卫失效,任务最终被写成 failed——用户点了取消却看到
    // 「失败」,OCR 的钱还白花了(job 20260919094352-fa6af6)。
    //
    // 返回 false 表示这一行已经不归我推进了,由调用方决定怎么收口。
    cas_persist_job_with_resources(
        deps.persist.db.as_ref(),
        &deps.persist.data_root,
        &deps.persist.output_root,
        &parent_job.snapshot(),
        &["queued", "running"],
    )
}

pub(super) async fn run_render_stage_after_translation(
    deps: ProcessRuntimeDeps,
    mut job: JobRuntimeState,
    job_paths: &JobPaths,
    source_pdf_path: &Path,
) -> Result<JobRuntimeState> {
    ensure_translations_dir_ready(&job_paths.translated_dir, &job.job_id)?;
    // 安装包不带字体、Typst 时（桌面端打开了按需下载），渲染前等它们下好；等不到，排版会失败并写明缺字体。
    retainpdf_data::runtime_assets::wait_for_runtime_assets(
        &deps.persist.data_root,
        Some(&deps.config.project_root),
        retainpdf_data::runtime_assets::RENDER_WAIT,
    )
    .await;
    let normalized_document_path =
        crate::job_runner::stage_contract::normalized_document_for_render(job.artifacts.as_ref(), &deps.persist.data_root);
    job.command = build_worker_stage_command(
        &deps.worker_command_runtime(),
        &job.request_payload,
        job_paths,
        WorkerStageCommand::Render {
            source_pdf_path,
            translations_dir: &job_paths.translated_dir,
            source_json_path: normalized_document_path.as_deref(),
            // 紧跟翻译的渲染：按任务的 translation.refine 决定是否先精修（默认 off）。
            refine: RenderRefine::AfterTranslation,
            study_source_dir: None,
        },
    )?;
    job.status = JobStatusKind::Running;
    job.stage = Some(job_stage_str(JobStage::Rendering).to_string());
    job.stage_detail = Some(job_stage_detail(JobStage::Rendering).to_string());
    // 进入新阶段就把进度清零,和 `prepare_translation_stage` 对称。
    //
    // 这对字段是 job 级的、跨阶段不自动重置。渲染阶段的进度走的是 stage
    // snapshot(stages.render 那个 2/3),从不写 job.progress_*,于是它整段都
    // 停在翻译留下的值上——stage_history 把渲染和 finished 两条都归档成了
    // 「59/59」,而那是翻译的块数,不是渲染的页数。
    job.progress_current = None;
    job.progress_total = None;
    job.updated_at = now_iso();
    clear_job_failure(&mut job);
    sync_runtime_state(&mut job);
    // 同 `prepare_translation_stage`:翻译与渲染之间同样有取消窗口,而且这里的
    // `job.status = Running` 是显式赋的,无条件写下去必然把终态抹掉。
    let updated = cas_persist_job_with_resources(
        deps.persist.db.as_ref(),
        &deps.persist.data_root,
        &deps.persist.output_root,
        &job.snapshot(),
        &["queued", "running"],
    )?;
    if !updated {
        return Ok(deps.persist.db.get_job(&job.job_id)?.into_runtime());
    }
    execute_process_job(deps, job, &[]).await
}

#[cfg(test)]
#[path = "translation_flow_stage_tests.rs"]
mod translation_flow_stage_tests;

#[cfg(test)]
mod stage_kind_contract {
    /// 分进程时翻译是中间阶段。同进程时只有最后的渲染完成才能结算。
    ///
    /// 单测只能锁住 `apply_process_completion` 在收到 `Intermediate` 时的行为;
    /// 把这里的调用改回 `Final`,那些单测照样全绿——实测过。真正会坏的是
    /// stage_history 的顺序,而那要跑完整的 book 流程才看得出来,单元测试够不着。
    /// 所以这里直接盯调用点。
    #[test]
    fn translation_stage_runs_as_an_intermediate_step() {
        let source = include_str!("translation_flow_stage.rs");
        let call = source
            .find("execute_process_job_stage(")
            .expect("翻译阶段必须走 execute_process_job_stage");
        let tail = &source[call..];
        let end = tail.find(").await").expect("调用应当被 await");
        assert!(
            tail[..end].contains("ProcessStageKind::Intermediate"),
            "翻译跑完后面还有渲染：这一步落终态会让 stage_history 出现 finished 夹在 rendering 前面"
        );
    }
}
