// 按段取的大 PDF（useProtectedPdfFile 的 { ranged }）交给 pdf.js：PDFDataRangeTransport 要哪段就用带鉴权的 fetch
// 取哪段。transport 只能给一个 Document 用，每次挂载新建一个。
//
// 取段失败（2026-12-24）：pdf.js 不知道，会一直等这一段，书页就一直空着。以前这里调 transport.abort()，以为 Document 会报错，
// 其实 pdf.js 里那个方法是空的。现在先自己再试两次；还不行就告诉界面（onFailure），用户点「重试」（retry）只补取没取到的那几段，
// pdf.js 等到了接着画，不用重开文档。

import { pdfjs } from "react-pdf";
import type { RangedPdfSource } from "./useProtectedPdfFile.js";

/** pdf.js 一次取多大（字节）。本机取段很快，块大一点请求少：323MB 的书大约 160 次就能取完。 */
export const READER_PDF_RANGE_CHUNK = 2 * 1024 * 1024;

/** 一段取失败后隔多久再试（毫秒）；试完还不行才报。 */
export const RANGE_RETRY_DELAYS: readonly number[] = [500, 2000];

export type PdfRangeTransport = InstanceType<typeof pdfjs.PDFDataRangeTransport> & {
  /** 补取没取到的那几段。 */
  retry: () => void;
};

type RangeTransportOptions = {
  /** 有一段几次都没取到（一批只报一次，retry 以后再失败才再报）。 */
  onFailure?: (error: Error) => void;
  retryDelays?: readonly number[];
};

export function createPdfRangeTransport(
  source: RangedPdfSource,
  { onFailure, retryDelays = RANGE_RETRY_DELAYS }: RangeTransportOptions = {},
): PdfRangeTransport {
  const transport = new pdfjs.PDFDataRangeTransport(source.length, null) as PdfRangeTransport;
  const missing = new Map<number, number>();
  let stopped = false;
  let reported = false;
  const load = async (begin: number, end: number): Promise<void> => {
    for (let attempt = 0; ; attempt += 1) {
      let chunk: Uint8Array;
      try {
        chunk = await source.fetchRange(begin, end);
      } catch (error) {
        if (stopped) return;
        if (attempt < retryDelays.length) {
          await new Promise((done) => setTimeout(done, retryDelays[attempt]));
          if (stopped) return;
          continue;
        }
        missing.set(begin, end);
        if (!reported) {
          reported = true;
          onFailure?.(error instanceof Error ? error : new Error(String(error)));
        }
        return;
      }
      if (!stopped) transport.onDataRange(begin, chunk);
      return;
    }
  };
  transport.requestDataRange = (begin: number, end: number) => void load(begin, end);
  transport.retry = () => {
    const again = [...missing];
    missing.clear();
    reported = false;
    for (const [begin, end] of again) void load(begin, end);
  };
  // 文档关掉时 pdf.js 会调它：换了书，旧的取段不再试、不再报。
  transport.abort = () => {
    stopped = true;
    missing.clear();
  };
  return transport;
}
