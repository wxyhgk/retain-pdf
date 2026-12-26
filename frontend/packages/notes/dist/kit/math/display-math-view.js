import { NodeSelection, Selection, TextSelection } from '@milkdown/prose/state';
import { breakIntoLines } from '../../math/line-breaks.js';
import { renderMathHtml } from '../../math/render.js';
import { doubleEnterExit, fenceExit, forgetPromotion, freshPromotion, rollBackPromotion } from './display-fence.js';
import { equationLabels, numberedSource, referencesKey } from './equation-numbers.js';
import { isFormulaBlock } from './formula-block.js';
import { renderWhileTyping } from './formula-typing.js';
import { SourcePopup } from './source-popup.js';
/** 正在写源码的公式。 */
export const openBlocks = new Set();
/** Each formula's view, by its element: ↩ or a key typed on one selected opens it. */
export const formulaViews = new WeakMap();
function paintFormula(host, source, emptyLabel, view) {
    host.classList.remove('is-empty', 'is-error');
    if (!source.trim()) {
        host.classList.add('is-empty');
        host.textContent = emptyLabel;
        return;
    }
    const labels = equationLabels(view.state);
    const result = renderMathHtml(source, true, labels);
    host.innerHTML = result.html;
    // As on the blog: its lines, hidden after it, shown when it is wider than the page (fit-formulas.ts).
    const lines = result.error ? null : breakIntoLines(source);
    const broken = lines ? renderMathHtml(lines, true, labels) : null;
    if (broken && !broken.error) {
        const holder = document.createElement('div');
        holder.innerHTML = broken.html;
        const display = holder.querySelector('.katex-display');
        if (display) {
            display.classList.add('katex-broken');
            display.hidden = true;
            host.append(display);
        }
    }
    host.classList.toggle('is-error', Boolean(result.error));
}
/**
 * The popup says what is wrong with the source, the formula itself showing
 * in place. What is still being typed at the caret is not wrong yet; a
 * mistake shows once the typing stops (the CSS waits).
 */
function paintError(host, source, caret, view) {
    const drawn = renderWhileTyping({ source, typed: source, caret, display: true, labels: equationLabels(view.state), lastGood: null });
    const error = drawn.state === 'ok' || drawn.state === 'typing' ? undefined : drawn.error;
    host.hidden = !error;
    host.replaceChildren();
    if (!error)
        return;
    const message = document.createElement('p');
    message.className = 'note-source-popup-error is-late';
    message.textContent = error;
    host.append(message);
}
export class DisplayMathView {
    dom;
    node;
    view;
    getPos;
    formula;
    popup = null;
    writing = false;
    /** The source with its number, as drawn. */
    numbered;
    /** What the references it shows stand for. */
    references;
    drawn = null;
    /** The last good drawing while the source is being typed. */
    lastGood = null;
    constructor(node, view, getPos, decorations) {
        this.node = node;
        this.numbered = numberedSource(node, decorations);
        this.references = referencesKey(decorations);
        this.view = view;
        this.getPos = getPos;
        this.dom = document.createElement('div');
        this.dom.className = 'note-display-math';
        this.dom.contentEditable = 'false';
        this.formula = document.createElement('div');
        this.formula.className = 'note-display-math-formula';
        this.dom.append(this.formula);
        this.dom.addEventListener('mousedown', this.onMouseDown);
        formulaViews.set(this.dom, this);
        this.renderFormula();
    }
    update(node, decorations) {
        if (node.type !== this.node.type || !isFormulaBlock(node))
            return false;
        this.node = node;
        this.numbered = numberedSource(node, decorations);
        this.references = referencesKey(decorations);
        this.renderFormula();
        if (!this.writing)
            this.popup?.setValue(node.textContent);
        return true;
    }
    // Come to with the arrow keys (or by ⌫ beside it), it is a stop: marked,
    // not opened (as SiYuan has it); the next arrow goes on past it. A click,
    // ↩ or a key typed opens it.
    selectNode() {
        this.dom.classList.add('is-selected');
    }
    deselectNode() {
        this.dom.classList.remove('is-selected');
        this.teardown();
    }
    /** Opened from the keyboard: ↩, or a key typed (put at the end of its source). */
    edit(typed = '') {
        this.open();
        if (!typed || !this.popup)
            return;
        const value = this.node.textContent + typed;
        this.popup.setValue(value);
        this.popup.input.setSelectionRange(value.length, value.length);
        this.writeSource(value);
    }
    setSelection() {
        this.open();
    }
    ignoreMutation() {
        return true;
    }
    /** 源码框就长在公式下面（不是浮窗）：里面的键盘、输入、点按归它自己，不归编辑器。 */
    stopEvent(event) {
        return this.popup?.contains(event.target) ?? false;
    }
    destroy() {
        this.dom.removeEventListener('mousedown', this.onMouseDown);
        this.teardown();
    }
    holds(selection) {
        if (!this.popup)
            return false;
        const pos = this.getPos();
        if (pos === undefined)
            return false;
        const node = this.view.state.doc.nodeAt(pos);
        if (!node)
            return false;
        if (selection instanceof NodeSelection)
            return selection.from === pos;
        return selection.from > pos && selection.to < pos + node.nodeSize;
    }
    renderFormula() {
        const input = this.popup?.input;
        const caret = input ? input.selectionStart : -1;
        const key = `${this.numbered}\n${this.references}\n${caret}`;
        if (key === this.drawn)
            return;
        this.drawn = key;
        if (!input || !this.numbered.trim()) {
            this.lastGood = null;
            paintFormula(this.formula, this.numbered, '公式', this.view);
            return;
        }
        // Being typed: drawn as far as it is written, never red while the typing goes on.
        const typed = this.node.textContent;
        const drawn = renderWhileTyping({
            source: this.numbered,
            typed,
            caret,
            display: true,
            labels: equationLabels(this.view.state),
            lastGood: this.lastGood,
            marks: true,
        });
        this.formula.classList.remove('is-empty', 'is-error');
        this.formula.innerHTML = drawn.html;
        this.formula.classList.toggle('is-stale', drawn.state === 'stale');
        if (drawn.state === 'ok' || drawn.state === 'typing')
            this.lastGood = this.formula.innerHTML;
    }
    onMouseDown = (event) => {
        if (event.button !== 0 || this.popup?.contains(event.target))
            return;
        event.preventDefault();
        event.stopPropagation();
        const pos = this.getPos();
        if (pos === undefined)
            return;
        const selected = this.view.state.selection;
        if (!(selected instanceof NodeSelection) || selected.from !== pos) {
            this.view.dispatch(this.view.state.tr.setSelection(NodeSelection.create(this.view.state.doc, pos)));
        }
        this.open();
    };
    open() {
        if (this.popup)
            return;
        // The formula stays where it is and follows the typing, so the text around it does not move.
        this.dom.classList.add('is-open');
        openBlocks.add(this);
        // One card with the formula (after ArcMD): the drawing on top, the TeX under it.
        this.popup = new SourcePopup({
            label: '行间公式',
            placeholder: '输入 LaTeX',
            value: this.node.textContent,
            rows: 2,
            variant: 'is-formula',
            owner: this.dom,
            maxInputHeight: () => 160,
            preview: (host, value) => paintError(host, value, this.popup?.input.selectionStart ?? value.length, this.view),
            latex: true,
            onInput: (value) => this.writeSource(value),
            onFinish: () => this.finish(),
            onRemove: () => this.removeBlock(),
            onExit: (side) => this.exit(side),
            onTabOut: () => this.leave(null, 'next'),
            onKey: (event) => this.key(event),
        });
        // The caret moved in the source (an arrow, a click): moved in the drawing too.
        for (const name of ['keyup', 'click', 'select'])
            this.popup.input.addEventListener(name, this.onCaretMoved);
        // Opening can happen inside a dispatch whose caller refocuses the editor afterwards.
        queueMicrotask(() => this.popup?.focus());
    }
    onCaretMoved = () => this.renderFormula();
    teardown() {
        this.dom.classList.remove('is-open');
        this.popup?.destroy();
        this.popup = null;
        openBlocks.delete(this);
        // Left: drawn as it is, mistakes and all.
        this.formula.classList.remove('is-stale');
        this.renderFormula();
    }
    writeSource(value) {
        const pos = this.getPos();
        if (pos === undefined)
            return;
        const current = this.view.state.doc.nodeAt(pos);
        if (!current || current.textContent === value)
            return;
        const next = current.type.create(current.attrs, value ? this.view.state.schema.text(value) : null);
        this.writing = true;
        const tr = this.view.state.tr.replaceWith(pos, pos + current.nodeSize, next);
        tr.setSelection(NodeSelection.create(tr.doc, pos));
        this.view.dispatch(tr);
        this.writing = false;
    }
    finish() {
        const pos = this.getPos();
        const node = pos === undefined ? null : this.view.state.doc.nodeAt(pos);
        this.teardown();
        if (pos === undefined || !node) {
            this.view.focus();
            return;
        }
        const after = pos + node.nodeSize;
        const $after = this.view.state.doc.resolve(after);
        const next = $after.nodeAfter;
        const before = this.view.state.doc.resolve(pos).nodeBefore;
        let tr = this.view.state.tr;
        let cursor = after;
        if (next?.isTextblock && !next.type.spec.code) {
            cursor = after + 1;
        }
        else if (before?.isTextblock && !before.type.spec.code) {
            cursor = pos - 1;
        }
        else {
            const paragraph = this.view.state.schema.nodes.paragraph;
            if (!paragraph) {
                this.view.focus();
                return;
            }
            tr = tr.insert(after, paragraph.create());
            cursor = after + 1;
        }
        this.view.dispatch(tr.setSelection(TextSelection.create(tr.doc, cursor)).scrollIntoView());
        this.view.focus();
    }
    /**
     * Behaviour after ArcMD (https://github.com/Ciao1019/ArcMD), internal/document/mathinput.go `enterMath` and
     * internal/editor/livecompile.go, MIT License. The keys that leave a formula being written: Enter at the end of
     * its source when its last line is empty (that line goes), `$` typed after a `$` at its end (the closing `$$`
     * goes); and right after a paragraph became this formula, Enter at its end goes on in a new paragraph under it,
     * Backspace or Esc give the paragraph back as it was written. Whether the key was taken.
     */
    key(event) {
        const input = this.popup?.input;
        if (!input || event.shiftKey || event.altKey || event.metaKey || event.ctrlKey)
            return false;
        const { value, selectionStart: start, selectionEnd: end } = input;
        const pos = this.getPos();
        const fresh = pos !== undefined && start === end && end === value.length && freshPromotion(this.view, pos);
        if (fresh && (event.key === 'Backspace' || event.key === 'Escape')) {
            this.teardown();
            return rollBackPromotion(this.view);
        }
        if (event.key === 'Enter') {
            const rest = fresh && value.trim() ? value : doubleEnterExit(value, start, end);
            if (rest === null)
                return false;
            this.leave(rest, 'below');
            return true;
        }
        if (event.key === '$') {
            const rest = fenceExit(value, start, end);
            if (rest === null)
                return false;
            this.leave(rest, 'below');
            return true;
        }
        return false;
    }
    /**
     * Out of the formula, its source now `value` (null: as it is): into a new paragraph under it (`below`), or into the
     * block after it (`next`; a new paragraph when that is not text).
     */
    leave(value, where) {
        forgetPromotion(this.view);
        if (value !== null) {
            this.popup?.setValue(value);
            this.writeSource(value);
        }
        const pos = this.getPos();
        const node = pos === undefined ? null : this.view.state.doc.nodeAt(pos);
        this.teardown();
        const paragraph = this.view.state.schema.nodes.paragraph;
        if (pos === undefined || !node || !paragraph) {
            this.view.focus();
            return;
        }
        const after = pos + node.nodeSize;
        const next = this.view.state.doc.resolve(after).nodeAfter;
        let tr = this.view.state.tr;
        if (where === 'below' || !next?.isTextblock || next.type.spec.code)
            tr = tr.insert(after, paragraph.create());
        this.view.dispatch(tr.setSelection(TextSelection.create(tr.doc, after + 1)).scrollIntoView());
        this.view.focus();
    }
    /** Out by an arrow key at the source's edge: the caret before or after the formula. */
    exit(side) {
        const pos = this.getPos();
        const node = pos === undefined ? null : this.view.state.doc.nodeAt(pos);
        this.teardown();
        if (pos === undefined || !node)
            return;
        const $at = this.view.state.doc.resolve(side < 0 ? pos : pos + node.nodeSize);
        this.view.dispatch(this.view.state.tr.setSelection(Selection.near($at, side)).scrollIntoView());
        this.view.focus();
    }
    removeBlock() {
        const pos = this.getPos();
        if (pos === undefined)
            return;
        const node = this.view.state.doc.nodeAt(pos);
        const paragraph = this.view.state.schema.nodes.paragraph;
        if (!node || !paragraph)
            return;
        this.teardown();
        const tr = this.view.state.tr.replaceWith(pos, pos + node.nodeSize, paragraph.create());
        tr.setSelection(TextSelection.near(tr.doc.resolve(pos + 1), 1));
        this.view.dispatch(tr.scrollIntoView());
        this.view.focus();
    }
}
