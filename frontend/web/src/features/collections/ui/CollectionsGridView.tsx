// 合集网格视图:新建按钮 + loading/error/empty/文件夹卡片网格。
import { Button } from "@retainpdf/ui";
import { EmptyState } from "@/ui/icons/EmptyState.jsx";
import type { LibraryCardItem } from "@/platform/contracts/library-payloads.js";
import { FolderCoverStack } from "./FolderCoverStack.jsx";
import type { CollectionRecord } from "../domain/controller.js";
import { AppSettingsIcon } from "@retainpdf/icons";

type CollectionsGridViewProps = {
  collections: CollectionRecord[];
  previews: Record<string, LibraryCardItem[]>;
  loading: boolean;
  error: string;
  onRetry: () => void;
  onCreate: () => void;
  onOpenFolder: (collection: CollectionRecord) => void;
  onManage: (collection: CollectionRecord) => void;
};

export function CollectionsGridView({
  collections,
  previews,
  loading,
  error,
  onRetry,
  onCreate,
  onOpenFolder,
  onManage,
}: CollectionsGridViewProps) {
  return (
    <section id="categories-view" className="library-view categories-view collections-view" aria-label="合集" data-collections-view="true">
      <div className="categories-head collections-head">
        <button
          id="categories-create-btn"
          type="button"
          className="app-button"
          onClick={onCreate}
        >
          新建合集
        </button>
      </div>
      {loading ? (
        <div className="events-empty">正在加载合集…</div>
      ) : error ? (
        <div className="events-empty">
          <p>{error}</p>
          <button
            type="button"
            className="app-button secondary"
            style={{ marginTop: 12 }}
            onClick={onRetry}
          >
            重试
          </button>
        </div>
      ) : collections.length === 0 ? (
        <EmptyState
          id="categories-empty"
          instrument="telescope"
            title="暂无合集"
          hint="把 PDF 按主题分组成书架，之后更好找。"
        >
          <Button variant="primary" size="lg" className="empty-state-action" onClick={onCreate}>
            新建合集
          </Button>
        </EmptyState>
      ) : (
        <div id="categories-grid" className="categories-grid collections-grid" data-collections-grid="true">
          {collections.map((collection) => (
            <div key={collection.collection_id} className="category-card collection-card">
              <button
                type="button"
                className="category-card-open"
                onClick={() => onOpenFolder(collection)}
              >
                <FolderCoverStack items={previews[collection.collection_id]} />
                <span className="category-card-name" title={collection.name}>{collection.name}</span>
                <span className="category-card-count">{collection.document_count} 本</span>
              </button>
              <button
                type="button"
                className="category-card-manage"
                aria-label={`管理合集 ${collection.name}`}
                title="管理"
                onClick={(event) => {
                  event.stopPropagation();
                  onManage(collection);
                }}
              >
                <AppSettingsIcon aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
