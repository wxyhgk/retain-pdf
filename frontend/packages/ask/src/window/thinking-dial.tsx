/**
 * 输入框那一行的思考按钮（2026-11-29 用户：「思考强度也单独搞一栏，点击后可以从下往上拉」「减少文字，多用动效」）。
 *
 * 按钮只有一个脑子图标和一排小格（几档就几格，开到哪档亮到哪格，颜色按档位位置 effortColor），不写字；档位名、说明在悬停里。
 * - 几档的：点开在按钮正上方弹出竖着的胶囊滑块（EffortSlider orientation="vertical"），从下往上拉越想越深，松手弹到最近一档；
 *   弹层从按钮那里长出来（transform-origin 在底下）。
 * - 只能开 / 关的（Qwen3、DeepSeek 这类）：点一下就换，不弹东西；换的时候图标弹一下、小格亮起来或灭掉。
 */
import { useRef, type CSSProperties, type ReactElement } from "react";
import { DeepIcon, FastIcon, ITEM_ICON, SMALL_ICON, ThinkIcon } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import type { AskConfigOption } from "../contract.js";
import { EffortSlider } from "../ui/elements/effort-slider.js";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/shadcn/popover.js";

export type ThinkingButtonProps = {
  thought: AskConfigOption;
  set: (configId: string, value: string) => void;
  /** 第几档（共几档）是什么颜色。 */
  colorAt: (index: number, count: number) => string;
  /** 档位显示的名字。 */
  nameOf: (choice: { value: string; name?: string }) => string;
};

/** 按钮上的小格：第一档（关）不算一格，往上几档几格，开到的亮。 */
function Meter({ index, count }: { index: number; count: number }): ReactElement {
  return (
    <span className="ask-thinking-meter" aria-hidden>
      {Array.from({ length: Math.max(1, count - 1) }, (_, bar) => (
        <span key={bar} data-on={bar < index ? "true" : undefined} style={{ "--bar": bar } as CSSProperties} />
      ))}
    </span>
  );
}

export function ThinkingButton({ thought, set, colorAt, nameOf }: ThinkingButtonProps): ReactElement {
  const popRef = useRef<HTMLDivElement | null>(null);
  const count = thought.options.length;
  const index = Math.max(0, thought.options.findIndex((choice) => choice.value === `${thought.currentValue}`));
  const current = thought.options[index];
  const name = current ? nameOf(current) : "";
  // 悬停写全：档位名、这一档的说明、这一项的说明（档位是猜的时候写「开关不一定起作用」）。
  const title = [`思考强度：${name}`, current?.description, thought.description].filter(Boolean).join("\n");
  const style = { "--ask-thinking-color": colorAt(index, count) } as CSSProperties;
  const on = index > 0;
  const face = (
    <>
      {/* key 跟着档位换：每换一档图标重新弹一下。 */}
      <ThinkIcon key={`${thought.currentValue}`} {...ITEM_ICON} className="ask-thinking-icon" aria-hidden />
      <Meter index={index} count={count} />
    </>
  );
  if (count === 2) {
    const [off, onChoice] = thought.options;
    return (
      <Button
        className="ask-thinking"
        role="switch"
        aria-checked={on}
        aria-label={`思考：${name}`}
        title={title}
        data-on={on ? "true" : undefined}
        style={style}
        onClick={() => set(thought.id, on ? off.value : onChoice.value)}
      >
        {face}
      </Button>
    );
  }
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button className="ask-thinking" aria-label={`思考强度：${name}`} title={title} data-on={on ? "true" : undefined} style={style}>
          {face}
        </Button>
      </PopoverTrigger>
      <PopoverContent ref={popRef} side="top" align="center" sideOffset={8} className="ask-thinking-pop" onOpenAutoFocus={(event) => {
        // 焦点给滑块，方向键（上下）马上能调。
        event.preventDefault();
        popRef.current?.querySelector<HTMLElement>("input")?.focus({ preventScroll: true });
      }}>
        <EffortSlider
          orientation="vertical"
          levels={thought.options.map((choice) => ({ id: choice.value, name: nameOf(choice), ...(choice.description ? { description: choice.description } : {}) }))}
          value={`${thought.currentValue}`}
          onChange={(value) => set(thought.id, value)}
          colorAt={colorAt}
          start={<FastIcon {...SMALL_ICON} aria-label="更快" />}
          end={<DeepIcon {...SMALL_ICON} aria-label="想得更深" />}
          aria-label={thought.name || "思考强度"}
        />
      </PopoverContent>
    </Popover>
  );
}
