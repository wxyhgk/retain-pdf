// 「RetainPDF 订阅」底下的海报（2026-12-26 用户：苹果发布会那种，要短，翻译那块能左右拉）：黑场、一句大字、
// 一页书上一束光，光的左边是译文、右边是原文，拖着光走；底下是去哪儿要邀请码。是排出来的字，不是图片。
//
// 还没激活、已经到期时出现；不写价格、不放购买按钮。扣多少照 platform/config/subscription.ts 的 subscriptionCredits。
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { QQ_GROUP, SUBSCRIPTION_LABEL } from "@/platform/config/subscription.js";

/** 刚打开时光停在哪（从左数的百分之几）；键盘一下走多少。 */
const START = 54;
const STEP = 4;
const clamp = (value: number) => Math.min(100, Math.max(0, value));

/** 同一页的两种文字：排版、公式一模一样，只有字换了。 */
function Sheet({ lang }: { lang: "en" | "zh" }) {
  const zh = lang === "zh";
  return (
    <div className="subscription-poster-sheet" lang={zh ? "zh-CN" : "en"} data-lang={lang}>
      <h4>{zh ? "光为什么走直线" : "Why light travels in straight lines"}</h4>
      <p>{zh
        ? "从一点到另一点，光走的总是用时最短的那条路。把每一条可能的路加在一起，远处的互相抵消，留下的就是我们看见的那一条。"
        : "Between two points, light takes the path of least time. Add up every path it could take: the distant ones cancel, and what remains is the single straight path that reaches our eyes."}</p>
      <p className="subscription-poster-formula">δ ∫ <i>n</i>(<i>r</i>) d<i>s</i> = 0</p>
    </div>
  );
}

/** 能左右拉的那一页。 */
function TranslatedPage() {
  const [split, setSplit] = useState(START);
  /** 动过手了：开场那一遍不再放。 */
  const [held, setHeld] = useState(false);
  const top = useRef<HTMLSpanElement | null>(null);
  const page = useRef<HTMLDivElement | null>(null);

  const follow = (event: PointerEvent) => {
    const edge = top.current?.getBoundingClientRect();
    const box = page.current?.getBoundingClientRect();
    if (!edge?.width || !box?.height) return;
    // 纸是斜着放的，上窄下宽：手指在哪一高度，就按那一高度有多宽算。
    const down = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
    const width = edge.width + (box.width - edge.width) * down;
    setSplit(clamp(((event.clientX - (box.left + box.width / 2)) / width + 0.5) * 100));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const next = { ArrowLeft: split - STEP, ArrowRight: split + STEP, Home: 0, End: 100 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setHeld(true);
    setSplit(clamp(next));
  };
  return (
    <div
      className="subscription-poster-stage"
      role="slider"
      tabIndex={0}
      aria-label="左右拉，对照原文和译文"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(split)}
      aria-valuetext={`译文占 ${Math.round(split)}%`}
      data-held={held ? "true" : undefined}
      style={{ "--split": `${split}%` } as CSSProperties}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setHeld(true);
        follow(event);
      }}
      onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) follow(event); }}
      onKeyDown={onKeyDown}
    >
      <div ref={page} className="subscription-poster-page" aria-hidden="true">
        <span ref={top} className="subscription-poster-edge" />
        <Sheet lang="en" />
        <Sheet lang="zh" />
        <span className="subscription-poster-beam" />
      </div>
    </div>
  );
}

/** renew：已经到期的人看的，进群是去续期，不是要邀请码。 */
export function SubscriptionPoster({ renew = false }: { renew?: boolean }) {
  return (
    <section className="subscription-poster" aria-label={`${SUBSCRIPTION_LABEL}介绍`}>
      <h3>不用 Key。<em>直接翻。</em></h3>
      <TranslatedPage />
      <footer className="subscription-poster-group">
        {/* 就在手机上看的扫不了：点图直接打开加群页。 */}
        <a href={QQ_GROUP.link} target="_blank" rel="noopener noreferrer" title="点开加群页">
          <img src={QQ_GROUP.qr} alt="RetainPDF QQ 交流群二维码" width={96} height={96} />
        </a>
        <div>
          <h4>{renew ? "续期，进群办。" : "邀请码，进群拿。"}</h4>
          <p>用 QQ 扫码进群，找群主{renew ? "续期" : "获取"}。<span>群号 <b>{QQ_GROUP.number}</b></span></p>
          <p>普通翻译 1 页扣 1，精翻 1 页扣 3，只识别每 3 页扣 1。</p>
        </div>
      </footer>
    </section>
  );
}
