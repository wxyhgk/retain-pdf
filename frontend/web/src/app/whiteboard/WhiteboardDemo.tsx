// 讲解脚本演示页：把写死的几份讲解脚本一步步画出来。不调后端。阅读页里的白板是另一样（@retainpdf/whiteboard/reading）。
// ?script=<key> 选脚本，?step=<n> 停在第几步（从 1 数），?still=1 不放动画（截图测试用）。

import { useMemo, useState } from "react";
import { Button } from "@retainpdf/ui";
import { Whiteboard } from "@retainpdf/whiteboard";
import { DEMO_SCRIPTS } from "./demo-scripts.js";

function readParams() {
  const params = new URLSearchParams(globalThis.location?.search || "");
  const key = params.get("script");
  const step = Number(params.get("step"));
  return {
    key: DEMO_SCRIPTS.some((demo) => demo.key === key) ? key! : DEMO_SCRIPTS[0].key,
    step: Number.isInteger(step) && step >= 1 ? step - 1 : 0,
    still: params.get("still") === "1",
  };
}

export function WhiteboardDemo() {
  const initial = useMemo(readParams, []);
  const [key, setKey] = useState(initial.key);
  const [step, setStep] = useState(initial.step);
  const demo = DEMO_SCRIPTS.find((item) => item.key === key) ?? DEMO_SCRIPTS[0];

  return (
    <main className="wbdemo">
      <header className="wbdemo-head">
        <h1>讲解脚本</h1>
      </header>
      <div className="wbdemo-body">
        <nav className="wbdemo-list" aria-label="讲解脚本">
          {DEMO_SCRIPTS.map((item) => (
            <Button
              key={item.key}
              variant="ghost"
              className="wbdemo-item"
              aria-current={item.key === key ? "true" : undefined}
              onClick={() => {
                setKey(item.key);
                setStep(0);
              }}
            >
              {item.label}
            </Button>
          ))}
        </nav>
        <Whiteboard
          key={demo.key}
          className="wbdemo-board"
          script={demo.script}
          step={step}
          onStepChange={setStep}
          reducedMotion={initial.still || undefined}
          onIssues={(issues) => console.warn("[whiteboard] 脚本问题", issues)}
        />
      </div>
    </main>
  );
}
