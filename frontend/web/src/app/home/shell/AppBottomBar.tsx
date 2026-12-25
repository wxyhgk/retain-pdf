// 底部三合一浮动栏(用户要求:添加左、搜索中、设置右,合成一条)。
// 合并了旧的 AppBottomActions(右下角添加/设置胶囊)+ LibrarySearchDock
// (底部居中搜索条)——之前是两个各飘各的浮岛,现在收成一条居中玻璃栏。
//
// 契约 id 全保留:library-add-pdf-btn / app-settings-btn / library-search-input
// (测试 + library-search-island 都按这些 id 找元素)。
//
// 关键:hidden 用 CSS display:none(不卸载),搜索框始终留在 DOM 里——
// library-search-island 在 connectedCallback 里 getElementById 抓这个 input 存引用,
// 一旦卸载重挂(如批量模式进出)引用就失效、搜索静默失灵(上一轮批量选择埋的
// 隐患)。这里改成隐藏而非卸载,引用永远有效。
// showSearch=false 用于"分类"tab:该 tab 下搜索语义不同,不渲染 input(测试
// 断言分类 tab 下 #library-search-input 不存在),只留添加/设置。

import { useHomeDialogStore, useHomeSettingsHub, useHomeWorkflowDialog } from "../home-services-context.js";
import { useStoreSnapshot } from "@/ui/hooks/use-store.js";
import { useLibrarySearchBinding } from "@/features/library/index.js";
import { TRANSLATION_WORKFLOW_DIALOG } from "@/features/ingest/domain.js";
import { openUserGuide } from "@/features/user-guide/index.js";
import { Button } from "@retainpdf/ui";
import { AppSettingsIcon, CloseIcon, HelpIcon, PlusIcon, TraceIcon } from "@retainpdf/icons";

// 任务中心浮层入口事件：平台 ?tab= 白名单（platform/navigation/pages.js）没有
// tasks 键且不可动（别的 agent 领地），故任务中心不做顶栏 Tab，走主页浮层——
// AppBottomBar 只负责派发打开事件，HomeApp 监听后挂载 TaskCenter。
export const HOME_TASK_CENTER_OPEN_EVENT = "retainpdf:open-task-center";

export function openTaskCenter() {
  document.dispatchEvent(new CustomEvent(HOME_TASK_CENTER_OPEN_EVENT));
}

export function AppBottomBar({ showSearch = true, hidden = false }) {
  // Shell 窄口直取:dialog 读侧 + workflow/settings 动作口。
  const dialogStore = useHomeDialogStore();
  const workflowDialog = useHomeWorkflowDialog();
  const settingsHub = useHomeSettingsHub();
  const dialog = useStoreSnapshot(dialogStore);
  const open = Boolean(dialog.open);
  // hooks 不能条件调用——始终订阅,只在 showSearch 时渲染 input(分类 tab 下
  // 只是拿着 query 不显示,无副作用)。
  const { query, onSearchChange } = useLibrarySearchBinding();

  return (
    <div className={`library-bottom-bar${hidden ? " is-hidden" : ""}`} aria-label="快捷操作栏">
      <button
        id="library-add-pdf-btn"
        type="button"
        className={`library-bottom-icon-btn primary${open ? " is-active" : ""}`}
        aria-label="添加 PDF"
        title="添加 PDF"
        aria-controls="translation-workflow-dialog"
        aria-expanded={open ? "true" : "false"}
        data-workflow-open={open
          ? TRANSLATION_WORKFLOW_DIALOG.datasetValues.open
          : TRANSLATION_WORKFLOW_DIALOG.datasetValues.closed}
        data-workflow-mode={dialog.mode}
        onClick={() => workflowDialog.requestOpenUpload()}
      >
        <PlusIcon aria-hidden="true" />
        {/* 装饰位钩子：装饰包 manifest 的 ornaments 声明了才显示，不设不占位（packages/ui/styles/ornaments.css） */}
        <span className="theme-ornament" data-ornament="bottom-add" aria-hidden="true" />
      </button>

      {showSearch ? (
        <div className="library-bottom-search" role="search">
          <input
            id="library-search-input"
            type="search"
            autoComplete="off"
            placeholder="搜索书籍、任务或日期"
            aria-label="搜索书籍"
            value={query}
            onChange={onSearchChange}
          />
          {/* 空态"清搜索" CTA 的配合位：有搜索词时才出现，一键回到全量列表 */}
          {query ? (
            <button
              id="library-search-clear-btn"
              type="button"
              className="library-bottom-search-clear"
              aria-label="清除搜索"
              title="清除搜索"
              onClick={() => onSearchChange({ target: { value: "" } })}
            >
              <CloseIcon aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}

      <button
        id="home-task-center-btn"
        type="button"
        className="library-bottom-icon-btn"
        aria-label="任务中心"
        title="任务中心"
        onClick={openTaskCenter}
      >
        <TraceIcon aria-hidden="true" />
        {/* 装饰位钩子，同添加钮 */}
        <span className="theme-ornament" data-ornament="bottom-tasks" aria-hidden="true" />
      </button>

      <Button
        id="home-user-guide"
        className="library-bottom-icon-btn"
        aria-label="使用说明"
        title="使用说明"
        aria-controls="user-guide-dialog"
        onClick={() => openUserGuide()}
      >
        <HelpIcon aria-hidden="true" />
        <span className="theme-ornament" data-ornament="bottom-guide" aria-hidden="true" />
      </Button>

      <button
        id="app-settings-btn"
        type="button"
        className="library-bottom-icon-btn"
        aria-label="设置"
        title="设置"
        aria-controls="app-settings-dialog"
        onClick={() => settingsHub.dialogStore.open({ tab: "api" })}
      >
        <AppSettingsIcon aria-hidden="true" />
        {/* 装饰位钩子，同添加钮 */}
        <span className="theme-ornament" data-ornament="bottom-settings" aria-hidden="true" />
      </button>
    </div>
  );
}
