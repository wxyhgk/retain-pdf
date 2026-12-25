// 概览里的「学习版」卡：挑从哪一档起换、换哪些词，生成；生成好了「读学习版」。有译文的书才有。
// 只管画，数据从 TranslationVersionsCard 来（和译文版本是同一份列表）。
import { useState } from "react";
import { BAR_ICON, StudyIcon } from "@retainpdf/icons";
import { Button, Checkbox, SegmentedControl } from "@retainpdf/ui";
import type { CreateStudyVersionInput, TranslationVersionsView } from "@retainpdf/contracts/library-documents";

import { canStudy, DEFAULT_STUDY_CHOICE, STUDY_LEVELS, studyInput, studyLevelOf, studyVersionOf, type StudyLevel } from "../../../domain/study-version-model.js";

export function StudyVersionPanel({ view, busy = false, error = "", onCreate, onRead }: {
  view: TranslationVersionsView | null;
  busy?: boolean;
  error?: string;
  onCreate: (payload: CreateStudyVersionInput) => unknown;
  /** 学习版的版本号和最近一次生成它的任务。 */
  onRead: (versionId: string, jobId: string) => unknown;
}) {
  const [picked, setPicked] = useState<StudyLevel | null>(null);
  const [kinds, setKinds] = useState({ general: DEFAULT_STUDY_CHOICE.general, terms: DEFAULT_STUDY_CHOICE.terms });
  if (!canStudy(view)) return null;
  const study = studyVersionOf(view);
  const running = study?.status === "running";
  const ready = study?.status === "succeeded";
  const level = picked ?? studyLevelOf(study);
  const nothing = !kinds.general && !kinds.terms;
  const failed = study?.status === "failed" ? "上次没生成成，再试一次。" : "";
  return (
    <section className="book-detail-overview-card book-detail-study" aria-label="学习版" data-book-detail-section="study">
      <div className="book-detail-overview-card-heading">
        <h3><StudyIcon {...BAR_ICON} aria-hidden="true" />学习版</h3>
        {running ? <span className="book-detail-versions-sub" role="status">正在生成…</span> : null}
        {ready ? <span className="book-detail-versions-sub">{STUDY_LEVELS.find(({ value }) => value === studyLevelOf(study))?.label}</span> : null}
      </div>
      <p className="book-detail-versions-hint">译文里夹进一部分原文的英文词，点词看中文。</p>
      <SegmentedControl<StudyLevel> size="sm" label="从哪一档的词起换" value={level} disabled={busy || running} onChange={setPicked} options={STUDY_LEVELS} />
      <div className="book-detail-study-row">
        <Checkbox label="通用词" checked={kinds.general} disabled={busy || running} onChange={(event) => setKinds({ ...kinds, general: event.target.checked })} />
        <Checkbox label="专业词" checked={kinds.terms} disabled={busy || running} onChange={(event) => setKinds({ ...kinds, terms: event.target.checked })} />
        <span className="book-detail-study-actions">
          <Button variant={ready ? "ghost" : "primary"} size="sm" disabled={busy || running || nothing} title={nothing ? "通用词、专业词至少换一种" : undefined} onClick={() => { void onCreate(studyInput({ level, ...kinds })); }}>
            {study ? "重新生成" : "生成"}
          </Button>
          {ready ? <Button variant="primary" size="sm" disabled={busy} onClick={() => { void onRead(study.version_id, study.job_ids.at(-1) ?? ""); }}>读学习版</Button> : null}
        </span>
      </div>
      {error || failed ? <p className="book-detail-versions-error" role="alert">{error || failed}</p> : null}
    </section>
  );
}
