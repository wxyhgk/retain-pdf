// 页码：点一下变成输入框，回车或点别处跳过去，Esc 不跳。底栏（ReaderZoomHud）用。
import { useEffect, useState, type ReactElement } from "react";
import { Button, Input } from "@retainpdf/ui";

import { clampPageNumber } from "../../pdf/scroll-to-page.js";

export function ReaderPageNumber({ currentPage, pageTo = currentPage, numPages, onGoToPage }: {
  currentPage: number;
  /** 书本摊开两页时右边那一页。 */
  pageTo?: number;
  numPages: number;
  onGoToPage?: (page: number) => void;
}): ReactElement {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(`${currentPage}`);

  useEffect(() => {
    if (!editing) {
      setDraft(`${Math.min(Math.max(currentPage, 1), Math.max(numPages, 1))}`);
    }
  }, [currentPage, numPages, editing]);

  const commitPage = () => {
    setEditing(false);
    if (!onGoToPage || numPages <= 0) {
      return;
    }
    const parsed = Number(`${draft}`.trim());
    onGoToPage(clampPageNumber(parsed, numPages));
  };

  if (editing) {
    return (
      <form
        className="reader-react-hud-page-form"
        onSubmit={(event) => {
          event.preventDefault();
          commitPage();
        }}
      >
        <Input
          size="sm"
          className="reader-react-hud-page-input"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          aria-label="跳转到页码"
          value={draft}
          autoFocus
          onChange={(event) => setDraft(event.target.value.replace(/[^\d]/g, ""))}
          onBlur={commitPage}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              setEditing(false);
              setDraft(`${currentPage}`);
            }
          }}
        />
        <span className="reader-react-hud-page-suffix">/ {numPages || "—"}</span>
      </form>
    );
  }
  return (
    <Button
      className="reader-react-hud-page reader-react-hud-page-btn"
      aria-label={numPages > 0 ? `跳转页码，当前第 ${currentPage} 页，共 ${numPages} 页` : "页码"}
      title={numPages > 0 ? "点击输入页码跳转" : undefined}
      disabled={!onGoToPage || numPages <= 0}
      onClick={() => {
        if (!onGoToPage || numPages <= 0) return;
        setDraft(`${currentPage}`);
        setEditing(true);
      }}
    >
      {numPages > 0
        ? `${Math.min(currentPage, numPages)}${pageTo > currentPage ? `–${pageTo}` : ""} / ${numPages}`
        : "—"}
    </Button>
  );
}
