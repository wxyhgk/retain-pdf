// 流水线各站 ↻ 点开后列出的事：OCR 站「重新 OCR」（带 OCR 指定页码）、翻译站「重新翻译」、
// 版面站「重新渲染」，任务停下时文档准备站「从头翻译整本」。从 BookDetailProcessingTab 拆出（那个文件要控制在 380 行内）。
//
// 书已经翻译完（或任务停下）、此刻没有任务在跑时才给：「再来一次」的动作挂在流水线各站上，点哪站列哪站的。
// 以前动作收在卡片头的「重新处理」里，流水线收起。

import type { ReactNode } from "react";
import { Button, Checkbox } from "@retainpdf/ui";
import { Languages, ScanText } from "lucide-react";

import type { JobRetryStage } from "@/platform/api/index.js";
import { PageSpecInput } from "../panels/PageSpecInput.js";
import { subscriptionCostText, pagesToProcess } from "../../domain/subscription-cost.js";
import { ReprocessCost, TranslationStageActions } from "../panels/translate/TranslationStageActions.jsx";
import type { StationAction } from "../panels/processing/ProcessingPipelineRail.jsx";
import type { StationKey } from "../../domain/assembly-line-model.js";
import type { BookDetailOcrPanelProps, BookDetailTranslationPanelProps } from "./processing-tab-types.js";

export function stationActionsOf({
  ocr,
  translation,
  translationStopped,
  currentModel = "",
  currentAgent = false,
  subscribed = false,
}: {
  ocr: BookDetailOcrPanelProps;
  translation: BookDetailTranslationPanelProps;
  translationStopped: boolean;
  /** 这本书现在用的模型（进度页 HUD 上那个）；不知道是空串。 */
  currentModel?: string;
  /** 这本书现在的译文是翻译 agent 翻的。 */
  currentAgent?: boolean;
  /** 设置里选着「RetainPDF 订阅」：费用写成要扣几页额度。 */
  subscribed?: boolean;
}): Partial<Record<StationKey, StationAction>> {
  const ocrCost = subscribed ? subscriptionCostText(pagesToProcess(ocr || {}), "ocr") : "";
  const restartCost = subscribed ? subscriptionCostText(pagesToProcess(translation), translation?.agentByDefault ? "agent" : "standard") : "";
  // OCR 指定页码挨着「重新 OCR」。
  const ocrOptions = (
    <div className="book-detail-ocr-range">
      <Checkbox
        className="book-detail-ocr-range-toggle"
        label="OCR 指定页码"
        checked={Boolean(ocr?.rangeOn)}
        onChange={(event) => ocr?.onRangeOnChange?.(event.target.checked)}
      />
      {ocr?.rangeOn ? (
        <div className="book-detail-ocr-range-inputs">
          <PageSpecInput
            id="book-detail-ocr-pages"
            label="要 OCR 的页码"
            value={ocr?.pageSpec ?? ""}
            pageCount={ocr?.pageCount}
            onChange={(value) => ocr?.onPageSpecChange?.(value)}
          />
        </div>
      ) : null}
    </div>
  );
  const ocrRow = (
    <li className="book-detail-reprocess-row" data-reprocess-stage="ocr">
      <div className="book-detail-reprocess-copy" title="重新识别版面和文字。之后要重新翻译，新结果才会用上。">
        <strong><ScanText aria-hidden="true" />重新 OCR</strong>
        <ReprocessCost free={false} label={ocrCost ? `${ocrCost}，之后要重新翻译` : "之后要重新翻译"} />
        {ocrOptions}
      </div>
      <div className="book-detail-reprocess-controls">
        <Button
          id="book-detail-start-ocr-btn"
          variant="secondary"
          disabled={Boolean(ocr?.pending) || Boolean(translation?.busy)}
          onClick={ocr?.onOcr}
        >
          <ScanText aria-hidden="true" />
          <span>{ocr?.pending ? "提交中…" : "开始"}</span>
        </Button>
      </div>
    </li>
  );
  // 停下的任务多一行「从头再来」：OCR 都没成功时，阶段动作全不可用，只剩这条路。
  const restartRow = translationStopped ? (
    <li className="book-detail-reprocess-row" data-reprocess-stage="restart">
      <div className="book-detail-reprocess-copy" title="重新执行 OCR、翻译和排版，费用重新计算。">
        <strong><Languages aria-hidden="true" />从头翻译整本</strong>
        <ReprocessCost free={false} label={restartCost || "费用重新计算"} />
      </div>
      <div className="book-detail-reprocess-controls">
        <Button
          id="book-detail-restart-translation-btn"
          variant="secondary"
          disabled={Boolean(translation?.busy) || Boolean(ocr?.pending)}
          onClick={translation?.onTranslate}
        >
          <span>{translation?.busy === "translate" ? "提交中…" : "开始"}</span>
        </Button>
      </div>
    </li>
  ) : null;
  // 换了书或任务就重新挂一份：选过的翻译方式、模型不能带到下一本书（2026-11-19：选了 haiku 的书之后，
  // 另一本书没动模型也用了 haiku，因为书详情弹窗一直开着，这个组件的状态留着）。
  const item = translation?.item || {};
  const sheetKey = `${item.document_id || item.id || ""}:${item.job_id || item.active_job_id || ""}`;
  const stageSheet = (stages: JobRetryStage[], extraRows: ReactNode = null) => (
    <TranslationStageActions
      key={`${sheetKey}:${stages.join(",")}`}
      variant="sheet"
      stages={stages}
      actions={translation?.stageActions}
      loading={translation?.stageActionsLoading}
      pendingStage={translation?.stageActionPending}
      error={translation?.stageActionError}
      onRetry={translation?.onRetryStage}
      estimate={translation?.estimateRetranslate}
      currentModel={currentModel}
      currentAgent={currentAgent || Boolean(translation?.agentByDefault)}
      pageCount={translation?.pageCount}
      extraRows={extraRows}
    />
  );
  return {
    ocr: { label: "重新 OCR", content: stageSheet([], ocrRow) },
    translate: { label: "重新翻译", content: stageSheet(["translation"]) },
    render: { label: "重新渲染", content: stageSheet(["render"]) },
    ...(restartRow ? { prepare: { label: "从头翻译", content: stageSheet([], restartRow) } } : {}),
  };
}
