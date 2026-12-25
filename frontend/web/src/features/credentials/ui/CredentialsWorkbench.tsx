// CredentialsWorkbench：凭据表单主体（OCR / 翻译 + 保存行），
// 从 CredentialsDialog 抽出的双宿主组件：
//   1. SettingsDialog 的接口区内嵌（常规入口，无二层弹窗）
//   2. CredentialsDialog（仅剩首次配置门 setupMode 一个场景）
// 两个宿主互斥挂载（设置是模态、门弹窗只从上传引导触发），BROWSER_IDS 的
// DOM id 不会同屏重复。状态/保存/校验全部走 useCredentialsController 的
// 单例 store——宿主只是壳。
import { BrandLogo } from "@/ui/icons/BrandLogo.jsx";
import type { BrandLogo as BrandLogoEntry } from "@/platform/config/brand-logos.js";
import { useEffect, useRef, useState } from "react";
import { CREDENTIAL_DOM_IDS } from "./credentials-dom-ids.js";
import { useCredentialsController } from "./useCredentialsController.js";
import { OcrPanels, TranslationPanel } from "./ProviderPanels.jsx";
import { Button } from "@retainpdf/ui";
import { DialogFooter } from "@retainpdf/ui";
import { FormStatusLine } from "@retainpdf/ui";
import { DoneIcon, InfoIcon, MineIcon, OcrIcon, SaveIcon } from "@retainpdf/icons";
import { OCR_PROVIDER_DEFINITIONS } from "@/platform/config/providers.js";
import { isLanSharedPage } from "@/platform/config/runtime.js";
import { ChoiceTiles } from "./ChoiceTiles.jsx";

const { browser: BROWSER_IDS } = CREDENTIAL_DOM_IDS;

// 保存成功反馈至少停留这么久。保存本身可能只要几毫秒（浏览器写 localStorage
// 是同步的），不兜底的话按钮闪一下就回到原样，用户根本看不到自己点成功了。
const SAVED_FEEDBACK_MS = 1600;

/** OCR 服务商卡片上的图：有官方标志用标志（GLM-OCR 是智谱），没有就用一个线条图标。 */
function OcrProviderIcon({ providerId, logo }: { providerId: string; logo?: BrandLogoEntry | null }) {
  if (logo) return <BrandLogo className="credential-choice-tile-logo" logo={logo} />;
  return providerId === "mineru" ? <MineIcon /> : <OcrIcon />;
}

export function CredentialsWorkbench() {
  const { credentials, view, handlers } = useCredentialsController();

  const setupMode = Boolean(view.setupMode);
  const status = view.dialogStatus || { message: "", tone: "" };
  const saving = status.tone === "pending";

  // 「点了没反应」的另一半：保存快到肉眼看不见时，给成功态一个最短停留。
  //
  // 触发锚点是「进入过 pending」，不是成功文案的内容——文案里的时刻精度只有秒，
  // 同一秒内连点两次会得到一模一样的字符串，若拿它当指纹就又退回"零变化"。
  // 每轮保存必然先经过 pending，在那里清掉上一次的指纹，成功时就一定重播。
  const [savedPulse, setSavedPulse] = useState(false);
  const lastSavedMessage = useRef("");
  useEffect(() => {
    if (status.tone === "pending") {
      lastSavedMessage.current = "";
      setSavedPulse(false);
      return;
    }
    if (status.tone !== "valid" || !status.message) return;
    if (status.message === lastSavedMessage.current) return;
    lastSavedMessage.current = status.message;
    setSavedPulse(true);
    const timer = setTimeout(() => setSavedPulse(false), SAVED_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [status.tone, status.message]);

  const saveLabel = saving
    ? "正在保存…"
    : savedPulse
      ? "已保存"
      : setupMode ? "保存并启动" : "保存接口";

  const saveAction = (
    <DialogFooter className="credential-dialog-actions credential-document-actions">
      <FormStatusLine id={BROWSER_IDS.status} status={view.dialogStatus} className="upload-status" />
      <Button
        id={BROWSER_IDS.saveButton}
        className={savedPulse ? "app-button is-saved" : "app-button"}
        // 保存期间禁用：此前全程可点，重复点击只会被 save-flow 的并发门
        // 静默丢弃，用户得不到任何"正在处理"的信号。
        disabled={saving}
        aria-busy={saving}
        onClick={() => handlers?.save?.()}
      >
        {savedPulse && !saving ? <DoneIcon aria-hidden="true" /> : <SaveIcon aria-hidden="true" />}
        {saveLabel}
      </Button>
    </DialogFooter>
  );

  return (
    <div className="credential-workbench">
      {isLanSharedPage() ? (
        // 经桌面版的局域网共享打开：Key 是那台电脑上的，这里显示的是占位符。
        <p className="credential-lan-shared-note" role="note" data-credential-lan-shared>
          你正通过局域网使用另一台电脑上的 RetainPDF：翻译和 OCR 用那台电脑设置好的 Key，不用在这里填，这里也改不了、检测不了。要换 Key 或检测，请在那台电脑上操作。
        </p>
      ) : null}
      <div className="credential-panels">
        <div className="credential-panel is-active" data-credential-panel="api">
          <div className="credential-card-grid credential-card-grid-compact credential-api-grid">
            <section className="credential-card credential-ocr-card">
              <div className="credential-card-head credential-card-head-rich">
                <span className="credential-card-icon" aria-hidden="true"><OcrIcon /></span>
                <div className="credential-card-copy">
                  <h3>OCR 识别</h3>
                </div>
              </div>
              {view.subscriptionSelected ? (
                <p className="credential-ocr-hint" role="note" data-credential-ocr-subscription>
                  <InfoIcon aria-hidden="true" />OCR 也走 RetainPDF 订阅，不用另填 Token。
                </p>
              ) : null}
              {/* 选了订阅只是藏起来，填过的 Token 都留着。服务商是一排图标卡片（以前是卡片头右边的下拉框）；id 留在外框上。 */}
              <div id={BROWSER_IDS.ocrProviderSelect} className="credential-ocr-provider-tiles" hidden={view.subscriptionSelected}>
                <ChoiceTiles
                  label="OCR 提供商"
                  value={credentials.ocrProvider}
                  disabled={saving}
                  onChange={(value) => handlers?.changeProvider?.({ currentTarget: { value } })}
                  options={OCR_PROVIDER_DEFINITIONS.map((provider) => ({
                    value: provider.id,
                    icon: <OcrProviderIcon providerId={provider.id} logo={provider.logo} />,
                    label: provider.label,
                    title: provider.description,
                    props: { "data-ocr-provider-option": provider.id },
                  }))}
                />
              </div>
              <div hidden={view.subscriptionSelected}><OcrPanels /></div>
            </section>
            <TranslationPanel footerAction={saveAction} />
          </div>
        </div>
      </div>
    </div>
  );
}
