// AI 改译文的确认卡片和改了什么（2026-11-29，后端 AI 控制树第一期）。桥替控制树问用户时先发一个 tool_call（kind edit，content 是 diff：
// path 写块编号，oldText、newText 是旧、新译文），再对它发 session/request_permission（改 / 以后都不用问 / 不改）。
// 卡片画「原来 → 改成」：逐字比对，只标改了的字（一样的太长只留两头几十个字），按钮照桥给的选项画。
import type { ReactElement } from "react";
import { EditIcon, ITEM_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import type { AskEdit } from "../acp/parts.js";

/** 一样的一段太长时两头各留多少个字（中间写「…」）。 */
const CONTEXT = 24;
/** 逐字比对的上限（旧 × 新的字数），再长就只去掉两头一样的。 */
const DIFF_CELLS = 400_000;

export type DiffOp = { type: "eq" | "del" | "ins"; text: string };

/** 旧、新两段去掉两头一样的：前缀、旧的中间、新的中间、后缀（按字算，不切开代理对）。 */
export function splitChange(oldText: string, newText: string): { prefix: string; removed: string; added: string; suffix: string } {
  const a = [...oldText];
  const b = [...newText];
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end += 1;
  return {
    prefix: a.slice(0, start).join(""),
    removed: a.slice(start, a.length - end).join(""),
    added: b.slice(start, b.length - end).join(""),
    suffix: a.slice(a.length - end).join(""),
  };
}

function push(ops: DiffOp[], type: DiffOp["type"], text: string): void {
  if (!text) return;
  const last = ops[ops.length - 1];
  if (last && last.type === type) last.text += text;
  else ops.push({ type, text });
}

/**
 * 逐字比对（最长公共子序列）：一段译文里零散改了几个字时只标那几个字（2026-11-29：只去两头会把中间一整段都标成改了）。
 * 夹在两处改动中间只一个字一样的并进改动，免得碎成一字一截。太长的退回只去两头。
 */
export function diffChars(oldText: string, newText: string): DiffOp[] {
  const { prefix, removed, added, suffix } = splitChange(oldText, newText);
  const a = [...removed];
  const b = [...added];
  const ops: DiffOp[] = [];
  push(ops, "eq", prefix);
  if (a.length * b.length > DIFF_CELLS || !a.length || !b.length) {
    push(ops, "del", removed);
    push(ops, "ins", added);
  } else {
    const width = b.length + 1;
    const table = new Uint32Array((a.length + 1) * width);
    for (let i = a.length - 1; i >= 0; i -= 1) {
      for (let j = b.length - 1; j >= 0; j -= 1) {
        table[i * width + j] = a[i] === b[j] ? table[(i + 1) * width + j + 1] + 1 : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < a.length || j < b.length) {
      if (i < a.length && j < b.length && a[i] === b[j]) {
        push(ops, "eq", a[i]);
        i += 1;
        j += 1;
      } else if (j < b.length && (i >= a.length || table[i * width + j + 1] >= table[(i + 1) * width + j])) {
        push(ops, "ins", b[j]);
        j += 1;
      } else {
        push(ops, "del", a[i]);
        i += 1;
      }
    }
  }
  push(ops, "eq", suffix);
  return absorbSingles(ops);
}

/** 前后都是改动、自己只一个字的「一样」并进两边的改动；挨着的一串改动收成「删一截、加一截」。 */
function absorbSingles(ops: readonly DiffOp[]): DiffOp[] {
  const expanded: DiffOp[] = [];
  ops.forEach((op, index) => {
    const before = ops[index - 1];
    const after = ops[index + 1];
    if (op.type === "eq" && [...op.text].length === 1 && before && before.type !== "eq" && after && after.type !== "eq") {
      expanded.push({ type: "del", text: op.text }, { type: "ins", text: op.text });
    } else {
      expanded.push(op);
    }
  });
  const out: DiffOp[] = [];
  let removed = "";
  let added = "";
  const flush = () => {
    if (removed) out.push({ type: "del", text: removed });
    if (added) out.push({ type: "ins", text: added });
    removed = "";
    added = "";
  };
  for (const op of expanded) {
    if (op.type === "del") removed += op.text;
    else if (op.type === "ins") added += op.text;
    else {
      flush();
      out.push({ ...op });
    }
  }
  flush();
  return out;
}

/** 一样的那段：开头只留结尾几十个字，结尾只留开头，中间的两头各留一些。 */
function clip(text: string, where: "head" | "middle" | "tail"): string {
  const chars = [...text];
  if (where === "head") return chars.length > CONTEXT ? `…${chars.slice(-CONTEXT).join("")}` : text;
  if (where === "tail") return chars.length > CONTEXT ? `${chars.slice(0, CONTEXT).join("")}…` : text;
  return chars.length > CONTEXT * 2 ? `${chars.slice(0, CONTEXT).join("")}…${chars.slice(-CONTEXT).join("")}` : text;
}

function Side({ ops, side }: { ops: readonly DiffOp[]; side: "old" | "new" }): ReactElement {
  const shown = ops.filter((op) => op.type === "eq" || (side === "old" ? op.type === "del" : op.type === "ins"));
  return (
    <span>
      {shown.map((op, index) => {
        if (op.type === "del") return <del key={index}>{op.text}</del>;
        if (op.type === "ins") return <ins key={index}>{op.text}</ins>;
        return <span key={index}>{clip(op.text, index === 0 ? "head" : index === shown.length - 1 ? "tail" : "middle")}</span>;
      })}
    </span>
  );
}

/** 一处改动：原来（改掉的字划掉）、改成（加上的字标出来）。 */
export function EditDiff({ edits }: { edits: readonly AskEdit[] }): ReactElement {
  return (
    <div className="ask-edit-diffs">
      {edits.map((edit, index) => {
        const ops = diffChars(edit.oldText, edit.newText);
        return (
          <div key={`${edit.path}:${index}`} className="ask-edit-diff">
            <span className="ask-edit-path">块 {edit.path}</span>
            <p className="ask-edit-line" data-side="old">
              <span className="ask-edit-tag">原来</span>
              <Side ops={ops} side="old" />
            </p>
            <p className="ask-edit-line" data-side="new">
              <span className="ask-edit-tag">改成</span>
              <Side ops={ops} side="new" />
            </p>
          </div>
        );
      })}
    </div>
  );
}

export type EditChoice = { optionId: string; kind: string; name: string };

/** 等用户点的确认卡片：标题、改了什么、按钮（允许一次是主按钮，「以后都不用问」次之，不改最轻）。 */
export function EditConfirm({ title, edits, options, onChoose }: { title: string; edits: readonly AskEdit[]; options: readonly EditChoice[]; onChoose: (optionId: string) => void }): ReactElement {
  const rank = (kind: string) => (kind === "allow_once" ? 0 : kind === "allow_always" ? 1 : 2);
  return (
    <div className="ask-edit-confirm" role="group" aria-label={title}>
      <div className="ask-edit-head">
        <EditIcon {...ITEM_ICON} aria-hidden />
        <span>{title}</span>
      </div>
      <EditDiff edits={edits} />
      <div className="ask-edit-actions">
        {[...options].sort((left, right) => rank(left.kind) - rank(right.kind)).map((option) => (
          <Button
            key={option.optionId}
            size="sm"
            variant={option.kind === "allow_once" ? "primary" : option.kind === "allow_always" ? "secondary" : "ghost"}
            data-kind={option.kind}
            onClick={() => onChoose(option.optionId)}
          >
            {option.name}
          </Button>
        ))}
      </div>
    </div>
  );
}
