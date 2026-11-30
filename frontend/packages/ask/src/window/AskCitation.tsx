// 回答里的出处角标（2026-11-30）：悬停浮卡写第几页第几句、那几句高亮的原文、整段译文、宿主画的缩略图；点了交给宿主跳到书页那一处。
// 查不到（found 是 false）的照普通字显示；宿主没给出处的只画号，不能点。
import { createContext, useContext, useEffect, useMemo, useState, type ReactElement, type ReactNode } from "react";
import { HoverCard } from "radix-ui";
import { Button } from "@retainpdf/ui";

import { citationLabel, clipAround, createCitationResolver, type AskCitation, type AskCitations, type CitationResolver } from "./answer-citations.js";

export type { AskCitation, AskCitations };

type CitationHost = AskCitations & { resolver: CitationResolver };

export const AskCitationContext = createContext<CitationHost | null>(null);

/** AskWindow 里用：宿主给的出处配上一个查询缓存。 */
export function useCitationHost(citations: AskCitations | undefined): CitationHost | null {
  return useMemo(() => (citations ? { ...citations, resolver: createCitationResolver(citations.resolve) } : null), [citations]);
}

function useCitation(host: CitationHost | null, ref: string): { citation: AskCitation | null; error: string } {
  const [state, setState] = useState<{ citation: AskCitation | null; error: string }>({ citation: null, error: "" });
  useEffect(() => {
    if (!host) return;
    let alive = true;
    host.resolver.get(ref).then(
      (citation) => { if (alive) setState({ citation, error: "" }); },
      (error) => { if (alive) setState({ citation: null, error: error instanceof Error ? error.message : String(error) }); },
    );
    return () => { alive = false; };
  }, [host, ref]);
  return state;
}

function Clip({ text, range, className, label }: { text: string; range: [number, number] | null | undefined; className: string; label: string }): ReactElement {
  const { before, hit, after } = clipAround(text, range);
  return (
    <p className={className} aria-label={label}>
      {before}
      {hit ? <mark>{hit}</mark> : null}
      {after}
    </p>
  );
}

function Card({ citation, error, preview }: { citation: AskCitation | null; error: string; preview: ReactNode }): ReactElement {
  if (!citation) return <p className="ask-cite-wait">{error ? `出处没查到：${error}` : "正在查这一处…"}</p>;
  return (
    <>
      <div className="ask-cite-head">
        <span>{citation.page ? `第 ${citation.page} 页` : "书里"}</span>
        <span>{citationLabel(citation)}</span>
      </div>
      {preview ? <div className="ask-cite-preview">{preview}</div> : null}
      {/* 有缩略图（书上那几句已经框出来）就不再列一遍原文。 */}
      {citation.sourceText && !preview ? <Clip className="ask-cite-source" label="原文" text={citation.sourceText} range={citation.sourceRange} /> : null}
      {citation.translatedText ? <Clip className="ask-cite-translated" label="译文" text={citation.translatedText} range={citation.translatedRange} /> : null}
      <span className="ask-cite-hint">点角标跳到书页上这一处</span>
    </>
  );
}

/** 一个出处角标。children 是号（1、2、3）。 */
export function AskCitationLink({ citeRef, children }: { citeRef: string; children: ReactNode }): ReactElement {
  const host = useContext(AskCitationContext);
  const { citation, error } = useCitation(host, citeRef);
  const [open, setOpen] = useState(false);
  if (!host) return <sup className="ask-cite" data-static="true">{children}</sup>;
  if (citation && !citation.found) return <span className="ask-cite-missing" title="书里找不到这一处">{`[[${citeRef}]]`}</span>;
  return (
    <HoverCard.Root openDelay={120} closeDelay={100} open={open} onOpenChange={setOpen}>
      <HoverCard.Trigger asChild>
        <Button
          className="ask-cite"
          aria-label={citation?.page ? `出处 ${String(children)}：第 ${citation.page} 页${citationLabel(citation)}` : `出处 ${String(children)}`}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (citation) host.open(citation);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
        >
          {children}
        </Button>
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content className="ask-cite-card" side="top" align="start" sideOffset={6} collisionPadding={12}>
          <Card citation={citation} error={error} preview={citation && host.preview ? host.preview(citation) : null} />
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
}
