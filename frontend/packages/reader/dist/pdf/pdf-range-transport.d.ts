import { pdfjs } from "react-pdf";
import type { RangedPdfSource } from "./useProtectedPdfFile.js";
/** pdf.js 一次取多大（字节）。本机取段很快，块大一点请求少：323MB 的书大约 160 次就能取完。 */
export declare const READER_PDF_RANGE_CHUNK: number;
/** 一段取失败后隔多久再试（毫秒）；试完还不行才报。 */
export declare const RANGE_RETRY_DELAYS: readonly number[];
export type PdfRangeTransport = InstanceType<typeof pdfjs.PDFDataRangeTransport> & {
    /** 补取没取到的那几段。 */
    retry: () => void;
};
type RangeTransportOptions = {
    /** 有一段几次都没取到（一批只报一次，retry 以后再失败才再报）。 */
    onFailure?: (error: Error) => void;
    retryDelays?: readonly number[];
};
export declare function createPdfRangeTransport(source: RangedPdfSource, { onFailure, retryDelays }?: RangeTransportOptions): PdfRangeTransport;
export {};
//# sourceMappingURL=pdf-range-transport.d.ts.map