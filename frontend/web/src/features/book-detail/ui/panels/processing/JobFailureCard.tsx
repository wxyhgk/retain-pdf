/** 任务失败时「错误」页里的一块：为什么失败、重试有没有用、后端给的根因，点开才取完整错误。
 *
 * # 起因
 *
 * DB 里 17/17 的失败一直都有完整的 failure_json（分类、上游、可重试、建议），
 * job 详情端点也带，**但书籍详情页只吃 document jobs 列表、从不打详情端点**。
 * 于是用户看到的只有「失败」两个字 —— 既不知道是谁的问题，也不知道重试有没有用。
 * 后端那一截已经补上（JobFailureBriefView 进了列表项），这里是呈现。
 *
 * # 主按钮不在这里
 *
 * 「从断点继续」「重新 OCR」放在「进度」页的状态行（PrimaryActionButton），和取消、详情在一处。
 * 这里只说它会沿用什么、花不花钱（hint），或者为什么没有主按钮（notice）。同一页两段都失败时，
 * 不是主角的那段把自己的按钮放进 action。
 *
 * # 完整错误为什么要点开才取
 *
 * 列表每 2 秒轮询一次，不能驮着 traceback（一条就是好几 KB）。所以默认只用
 * 列表里那份简报；点「完整错误」时才去打一次 job 详情端点拿完整错误。
 */
import { Button, IconButton } from "@retainpdf/ui";
import { useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  BannedIcon,
  CaretIcon,
  CopyIcon,
  CostIcon,
  DoneIcon,
  LoadingIcon,
  RestartIcon,
  ServiceIcon,
  SettingsIcon,
  WarnIcon,
} from "@retainpdf/icons";

import { HomeSettingsHubContext } from "@/ui/context/home-services-context.js";
import { copyText } from "@/platform/utils/clipboard.js";
import { appEnvironment, type JobFailureFacts } from "../../../domain/job-failure-detail.js";
import type { ProviderErrorHint } from "@/platform/api/index.js";
import type { JobFailureBrief } from "@/platform/contracts/library-payloads.js";
import {
  failureAdvice,
  failureDiagnosticText,
  failureSubtitle,
} from "../../../domain/job-failure-model.js";

export type JobFailureCardProps = {
  failure?: JobFailureBrief | null;
  jobId?: string;
  /** 主动作会沿用什么、花不花钱（「沿用已有译文，只重新排版」）。 */
  hint?: string;
  /** 没有主动作时的说明（例如「OCR 没有完成，只能从 OCR 重新开始」）。 */
  notice?: string;
  /** 主动作提交失败的原因，就地显示。 */
  actionError?: string;
  /** 取完整错误（含 traceback）。不给就不画「完整错误」。 */
  loadDetail?: (jobId: string) => Promise<string>;
  /** 这一段自己的按钮（两段都失败时，不在状态行上的那段）。 */
  action?: ReactNode;
  /** 复制诊断信息时补上失败码、上游的码和地址、这次用的 OCR 和模型。不给就只复制简报。 */
  loadFacts?: (jobId: string) => Promise<JobFailureFacts>;
  /** 服务商错误码目录里对应的那条提示（「智谱账号余额或资源包不足……」）。不给或查不到就不画。 */
  loadHint?: (jobId: string) => Promise<ProviderErrorHint | null>;
};


export function JobFailureCard({
  failure,
  jobId,
  hint = "",
  notice = "",
  actionError = "",
  loadDetail,
  action = null,
  loadFacts,
  loadHint,
}: JobFailureCardProps) {
  const [detail, setDetail] = useState<string>("");
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [copied, setCopied] = useState(false);

  const [providerHint, setProviderHint] = useState<ProviderErrorHint | null>(null);
  useEffect(() => {
    setProviderHint(null);
    if (!loadHint || !jobId) return undefined;
    let cancelled = false;
    // 查不到、网络断了都不打扰：这一行只是锦上添花，下面后端的说法照样在。
    loadHint(jobId).then((hint) => { if (!cancelled) setProviderHint(hint); }, () => {});
    return () => { cancelled = true; };
  }, [jobId, loadHint]);

  const advice = failureAdvice(failure);
  // 换 Key 这类要去设置里改的失败，给一个直达「设置 → 接口」的按钮；设置窗口叠在详情上面，存完关掉就回到这里点重试。
  // 取不到设置入口（单独挂载、测试）就不画。
  const settingsHub = useContext(HomeSettingsHubContext);
  const openSettings = advice.settingsAction && settingsHub?.dialogStore
    ? () => settingsHub.dialogStore.open({ tab: "api" })
    : null;
  const subtitle = failureSubtitle(failure);
  const expanded = Boolean(detail || detailError);

  const expand = useCallback(async () => {
    if (!loadDetail || !jobId || loadingDetail || expanded) return;
    setLoadingDetail(true);
    setDetailError("");
    try {
      setDetail((await loadDetail(jobId)) || "（服务端没有返回更多信息）");
    } catch (cause) {
      // 取不到完整错误不该让这一块垮掉 —— 上面那份简报本身就有用。
      setDetailError(cause instanceof Error ? cause.message : "读取完整错误失败");
    } finally {
      setLoadingDetail(false);
    }
  }, [expanded, jobId, loadDetail, loadingDetail]);

  const copy = useCallback(async () => {
    // 取不到详情（离线、任务被删）也照样复制简报。
    const facts = loadFacts && jobId ? await loadFacts(jobId).catch(() => null) : null;
    await copyText(failureDiagnosticText({ failure, jobId, detail, facts, environment: appEnvironment() }));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }, [detail, failure, jobId, loadFacts]);

  return (
    <section className="book-detail-failure-card" data-job-failure="true" aria-label="失败诊断">
      <header className="book-detail-failure-head">
        <WarnIcon className="book-detail-failure-icon" aria-hidden="true" />
        <h4>{advice.title}</h4>
        <span className="book-detail-failure-tools">
          {action}
          <IconButton size="sm" label={copied ? "已复制" : "复制诊断信息"} onClick={() => void copy()}>
            {copied ? <DoneIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
          </IconButton>
        </span>
      </header>

      <p className="book-detail-failure-chips">
        {subtitle ? (
          <span className="book-detail-failure-chip" data-failure-chip="source"><ServiceIcon aria-hidden="true" />{subtitle}</span>
        ) : null}
        <span className="book-detail-failure-chip" data-failure-chip="retry" data-retry-helps={advice.retryLikelyHelps ? "true" : "false"}>
          {advice.retryLikelyHelps ? <RestartIcon aria-hidden="true" /> : <BannedIcon aria-hidden="true" />}
          {advice.retryLikelyHelps ? "重试多半有用" : "重试解决不了"}
        </span>
      </p>

      {/* 重试有用时，「重试多半有用」加上状态行的按钮已经说够了；没用时才需要说该做什么（换 Key、换文件）。 */}
      {advice.retryLikelyHelps ? null : <p className="book-detail-failure-action">{advice.action}</p>}
      {openSettings ? (
        <Button variant="secondary" size="sm" className="book-detail-failure-settings" data-failure-open-settings="true" onClick={openSettings}>
          <SettingsIcon aria-hidden="true" />
          {advice.settingsAction}
        </Button>
      ) : null}

      {providerHint ? (
        <p className="book-detail-failure-provider" data-failure-provider-hint={providerHint.vendor} title={providerHint.meaning || undefined}>
          <strong>{providerHint.vendorLabel}{providerHint.code ? ` ${providerHint.code}` : ""}</strong>
          {providerHint.hint}
        </p>
      ) : null}

      {/* 后端自己给的根因。它常常就是上游原样抛回来的那句英文，但那句往往比我们
          的分类更具体（「parsing failed, please try again later」）。 */}
      {failure?.root_cause ? (
        <p className="book-detail-failure-cause" data-failure-root-cause="true">{failure.root_cause}</p>
      ) : null}

      {hint ? (
        <p className="book-detail-failure-hint" data-failure-hint="true"><CostIcon aria-hidden="true" />{hint}</p>
      ) : notice ? (
        <p className="book-detail-failure-hint" data-failure-notice="true">{notice}</p>
      ) : null}
      {actionError ? (
        <p className="book-detail-failure-detail-error" role="alert" data-failure-action-error="true">{actionError}</p>
      ) : null}

      {loadDetail && jobId && !expanded ? (
        <Button variant="ghost" size="sm" className="book-detail-failure-expand" disabled={loadingDetail} onClick={() => void expand()}>
          {loadingDetail ? <LoadingIcon className="animate-spin" aria-hidden="true" /> : <CaretIcon aria-hidden="true" />}
          {loadingDetail ? "读取中…" : "完整错误"}
        </Button>
      ) : null}
      {detailError ? (
        <p className="book-detail-failure-detail-error" role="alert">{detailError}</p>
      ) : null}
      {detail ? (
        <pre className="book-detail-failure-detail" data-failure-detail="true">{detail}</pre>
      ) : null}
    </section>
  );
}
