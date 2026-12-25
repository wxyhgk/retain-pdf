// 主页顶部"图书馆 / 合集"分栏(裸 Tabs 原语,不经 src/components/ui/tabs.jsx
// 默认皮肤——同 StatusDetailDialog/SettingsDialog 的既有选择,用项目自有
// class,不接 shadcn 默认视觉)。
//
// 图标化:每个 tab 前置语义图标 + 短文字(纯图标伤 wayfinding)。
// 激活 tab 是纯页面级 UI 态(HomeApp useState),不持久化——刷新回到图书馆。

import { useHomeTabVisible } from "@/features/auth/index.js";
import { Tabs as TabsPrimitive } from "radix-ui";
import { LibraryIcon, StackIcon } from "@retainpdf/icons";

// 命名统一：UI tab key "categories" == Domain "collections" == 视图 "CategoriesView/CollectionsView" 三名一物。
// 契约：DOM id `library-top-tab-categories` 与 activeTab === "categories" 为历史契约（tests/home-app-component.test.mjs
// 断言该 id），不可改为 "collections" —— 功能等同于 collections。详见 `features/collections` 与
// `features/library/categories/CategoriesView.tsx`（已导出 CollectionsView 别名，逐步向 collections 收口）。
// 若后续全量重命名，需同步改：LibraryTopTabs key / HomeApp activeTab / home-return-state activeTab /
// categories-view DOM id / CSS .categories-*。
export const COLLECTIONS_TAB_KEY = "categories"; // 领域名 collections，UI 契约名 categories
const TABS = [
  { key: "library", label: "图书馆", Icon: LibraryIcon },
  { key: COLLECTIONS_TAB_KEY, label: "合集", Icon: StackIcon },
];

export function LibraryTopTabs({ active, onChange }: { active: string; onChange: (key: string) => void }) {
  const visible = useHomeTabVisible();
  return (
    <TabsPrimitive.Root
      className="library-top-tabs-root"
      value={active}
      onValueChange={onChange}
    >
      <TabsPrimitive.List className="library-top-tabs" aria-label="图书馆视图">
        {TABS.filter((tab) => visible(tab.key)).map((tab) => (
          <TabsPrimitive.Trigger
            key={tab.key}
            value={tab.key}
            id={`library-top-tab-${tab.key}`}
            className={`library-top-tab ${active === tab.key ? "is-active" : ""}`.trim()}
          >
            <tab.Icon />
            <span>{tab.label}</span>
            {/* 装饰位钩子：装饰包 manifest 的 ornaments 声明了才显示（top-tab-library / top-tab-collections） */}
            <span className="theme-ornament" data-ornament={`top-tab-${tab.key === COLLECTIONS_TAB_KEY ? "collections" : tab.key}`} aria-hidden="true" />
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  );
}
