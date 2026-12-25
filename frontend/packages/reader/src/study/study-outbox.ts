// 点过的词、见过的词先记在这台电脑上，攒一小批送给后端；没送到的留着，下次打开接着送（后端按编号、按天认，不会记两遍）。
import type { ReaderStudyClick, ReaderStudySighting, ReaderStudyWordsPort } from "../contracts/study.js";

const KEY = "retainpdf:reader:study-words:v1";
const CLICKS_AT_ONCE = 200;
const SEEN_AT_ONCE = 1000;
/** 后端一直不在时别把浏览器的存储撑满：只留最近的这么多。 */
const KEEP = 3000;

type Batch = { clicks: ReaderStudyClick[]; seen: ReaderStudySighting[] };
type Waiting = Record<string, Batch>;

const seenKey = ({ block_id, lemma, seen_on }: ReaderStudySighting) => `${block_id}|${lemma}|${seen_on}`;

function read(): Waiting {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value as Waiting : {};
  } catch {
    return {};
  }
}

function write(waiting: Waiting): void {
  try {
    const left = Object.entries(waiting).filter(([, { clicks, seen }]) => clicks.length || seen.length);
    if (left.length) localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(left)));
    else localStorage.removeItem(KEY);
  } catch {
    // 存不下就算了：只是少记几个词。
  }
}

export function queueStudyWords(documentId: string, { clicks = [], seen = [] }: Partial<Batch>): void {
  const waiting = read();
  const mine = waiting[documentId] ?? { clicks: [], seen: [] };
  const known = new Set(mine.seen.map(seenKey));
  waiting[documentId] = {
    clicks: [...mine.clicks, ...clicks].slice(-KEEP),
    seen: [...mine.seen, ...seen.filter((one) => !known.has(seenKey(one)))].slice(-KEEP),
  };
  write(waiting);
}

/** 送出去的拿掉（送的当口又记下的留着）。 */
function drop(documentId: string, sent: Batch): void {
  const waiting = read();
  const mine = waiting[documentId];
  if (!mine) return;
  const clicks = new Set(sent.clicks.map(({ click_id }) => click_id));
  const seen = new Set(sent.seen.map(seenKey));
  waiting[documentId] = { clicks: mine.clicks.filter(({ click_id }) => !clicks.has(click_id)), seen: mine.seen.filter((one) => !seen.has(seenKey(one))) };
  write(waiting);
}

let sending: Promise<void> | null = null;

/** 把攒着的都送出去，一本书一本书、一批一批。断网、后端出错就停下留着；后端说这一批不对（4xx）就丢掉，重发也没用。 */
export function sendStudyWords(port: ReaderStudyWordsPort): Promise<void> {
  sending ??= (async () => {
    for (const documentId of Object.keys(read())) {
      for (;;) {
        const mine = read()[documentId];
        const batch = { clicks: mine?.clicks.slice(0, CLICKS_AT_ONCE) ?? [], seen: mine?.seen.slice(0, SEEN_AT_ONCE) ?? [] };
        if (!batch.clicks.length && !batch.seen.length) break;
        try {
          await port.record(documentId, batch);
        } catch (error) {
          const status = Number((error as { status?: unknown } | null)?.status);
          // 登录过期、太频繁：过一会儿就好，留着。
          if (!(status >= 400 && status < 500) || [401, 403, 408, 429].includes(status)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", error);
        }
        drop(documentId, batch);
      }
    }
  })().finally(() => { sending = null; });
  return sending;
}
