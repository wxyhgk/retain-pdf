/** 下载原文 / 对照 / 译文 PDF 的三行，在书页区右上角「⋯」里（ReaderCornerMenu，2026-12-26；以前是右缘竖条最下面的一颗，自己带菜单）。
 *
 * 不能下的那一路不藏、就地说原因：原因写在名字底下一行（title 要悬停才看得到，disabled 的按钮还弹不出来）。
 * 三行一直在 DOM 里（菜单收着时只是不显示）：id 不变，下载到一半收起菜单，「正在下」的样子也不丢。
 */
import { BAR_ICON, CompareIcon, SourceIcon, TranslatedIcon, type Icon as IconType } from "@retainpdf/icons";
import type { ReactElement } from "react";

import {
  READER_DOWNLOAD_ACTIONS,
  readerDownloadDisabledReason,
  trimReaderDownloadString,
} from "../../external.js";
import { useReaderContext } from "./reader-context.js";
import {
  useReaderDownloads,
  type ReaderDownloadAction,
} from "./use-reader-downloads.js";
import type { ReaderDownloadContext } from "../../hooks/use-reader-session.js";

const ICONS: Record<ReaderDownloadAction, IconType> = {
  source: SourceIcon,
  sideBySide: CompareIcon,
  translated: TranslatedIcon,
};

const SHORT: Record<ReaderDownloadAction, string> = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文",
};

export type ReaderDownloadActionsProps = {
  /** 缺省时从 reader context 取 controller.download */
  download?: ReaderDownloadContext;
};

export function ReaderDownloadActions(props: ReaderDownloadActionsProps): ReactElement {
  const ctx = useReaderContext();
  const download = props.download ?? ctx?.download;
  const { urls, downloadItems, busyActions, handleDownload } = useReaderDownloads(download);

  return (
    <div className="reader-download-actions" role="group" aria-label="下载 PDF">
        {downloadItems.map((action) => {
          const meta = READER_DOWNLOAD_ACTIONS[action];
          const url = trimReaderDownloadString(urls[action]);
          const busy = busyActions.has(action);
          const enabled = Boolean(url) && !busy;
          const reason = enabled ? "" : readerDownloadDisabledReason(action, urls);
          const Icon = ICONS[action];
          return (
            <button
              key={action}
              type="button"
              id={`reader-download-${action}`}
              className={`reader-download-action${busy ? " is-busy" : ""}`}
              disabled={!enabled}
              aria-label={enabled ? `下载${meta.label}` : reason}
              onClick={() => {
                void handleDownload(action);
              }}
            >
              <Icon {...BAR_ICON} aria-hidden />
              <span className="reader-download-action-text">
                <span className="reader-download-action-label">{SHORT[action]} PDF</span>
                {reason ? <span className="reader-download-action-reason">{reason}</span> : null}
              </span>
            </button>
          );
        })}
    </div>
  );
}
