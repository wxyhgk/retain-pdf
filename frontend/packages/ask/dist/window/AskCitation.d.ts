import { type ReactElement, type ReactNode } from "react";
import { type AskCitation, type AskCitations, type CitationResolver } from "./answer-citations.js";
export type { AskCitation, AskCitations };
type CitationHost = AskCitations & {
    resolver: CitationResolver;
};
export declare const AskCitationContext: import("react").Context<CitationHost>;
/** AskWindow 里用：宿主给的出处配上一个查询缓存。 */
export declare function useCitationHost(citations: AskCitations | undefined): CitationHost | null;
/** 一个出处角标。children 是号（1、2、3）。 */
export declare function AskCitationLink({ citeRef, children }: {
    citeRef: string;
    children: ReactNode;
}): ReactElement;
