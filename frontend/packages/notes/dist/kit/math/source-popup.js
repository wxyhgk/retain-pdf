// 来自 RetainNote（MIT）：packages/editor-kit/math/source-popup.ts @ 6f88550e
/**
 * The source of a display formula, edited under its drawing (RetainNote floats it over the page; here it is part of
 * the block, 不用浮窗). The node view owns the document; this only owns the textarea, an optional line under the
 * drawing (what is wrong) and the finish/remove keys.
 */
import { applyCompletion, completionQuery, deleteBracePair, nextSlot, typeBrace } from './latex-assist.js';
import { LatexCompletionMenu } from './latex-completion-menu.js';
export class SourcePopup {
    root;
    input;
    preview;
    options;
    completion;
    /** An edit of its own is being typed in: not something to complete. */
    applying = false;
    constructor(options) {
        this.options = options;
        const root = document.createElement('div');
        root.className = 'note-source-popup';
        if (options.variant)
            root.classList.add(options.variant);
        root.setAttribute('role', 'dialog');
        root.setAttribute('aria-label', options.label);
        this.preview = options.preview ? document.createElement('div') : null;
        if (this.preview) {
            this.preview.className = 'note-source-popup-preview';
            root.append(this.preview);
        }
        const input = document.createElement('textarea');
        input.className = 'note-source-popup-input';
        input.rows = options.rows;
        input.spellcheck = false;
        input.placeholder = options.placeholder;
        input.setAttribute('aria-label', `${options.label}源码`);
        input.value = options.value;
        root.append(input);
        options.owner.append(root);
        this.root = root;
        this.input = input;
        this.renderPreview();
        this.fitInput();
        input.addEventListener('input', this.onInput);
        input.addEventListener('keydown', this.onKeyDown);
        this.completion = options.latex ? new LatexCompletionMenu((command) => this.complete(command)) : null;
        if (this.completion) {
            input.addEventListener('blur', this.onBlur);
            input.addEventListener('click', this.onCaretMoved);
            input.addEventListener('keyup', this.onCaretMoved);
        }
    }
    get value() {
        return this.input.value;
    }
    focus() {
        this.input.focus({ preventScroll: true });
        const end = this.input.value.length;
        this.input.setSelectionRange(end, end);
    }
    /** Follow a document change made elsewhere, such as undo. */
    setValue(value) {
        if (this.input.value === value)
            return;
        this.input.value = value;
        this.renderPreview();
        this.fitInput();
    }
    contains(target) {
        return this.root.contains(target);
    }
    destroy() {
        this.completion?.destroy();
        this.root.remove();
    }
    renderPreview() {
        if (this.preview)
            this.options.preview?.(this.preview, this.input.value);
    }
    fitInput() {
        this.input.style.height = 'auto';
        this.input.style.height = `${Math.min(this.input.scrollHeight, this.options.maxInputHeight())}px`;
    }
    onInput = () => {
        this.fitInput();
        this.renderPreview();
        this.options.onInput(this.input.value);
        if (!this.applying)
            this.offerCompletion();
    };
    /** Offers the commands that complete the one at the caret, under the field. */
    offerCompletion() {
        const { input, completion } = this;
        if (!completion)
            return;
        const query = input.selectionStart === input.selectionEnd ? completionQuery(input.value, input.selectionStart) : null;
        if (!query) {
            completion.hide();
            return;
        }
        completion.show(query.prefix, () => {
            const box = input.getBoundingClientRect();
            return { left: box.left + 8, top: box.top, bottom: box.bottom };
        });
    }
    onCaretMoved = (event) => {
        if (event instanceof KeyboardEvent && !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key))
            return;
        this.offerCompletion();
    };
    onBlur = () => {
        this.completion?.hide();
    };
    /** Types an edit in, as typing would: it can be undone. */
    apply(edit) {
        const input = this.input;
        this.applying = true;
        try {
            input.setSelectionRange(edit.from, edit.to);
            if (edit.from !== edit.to || edit.insert) {
                const typed = edit.insert
                    ? document.execCommand('insertText', false, edit.insert)
                    : document.execCommand('delete');
                if (!typed) {
                    input.setRangeText(edit.insert, edit.from, edit.to, 'end');
                    this.onInput();
                }
            }
            input.setSelectionRange(edit.caret, edit.caret);
        }
        finally {
            this.applying = false;
        }
    }
    complete(command) {
        const input = this.input;
        const query = completionQuery(input.value, input.selectionStart);
        this.completion?.hide();
        if (query)
            this.apply(applyCompletion(input.value, query, command));
    }
    /** The keys of LaTeX typing help. Whether this one was taken. */
    latexKey(event) {
        const { input, completion } = this;
        if (!completion || event.isComposing || event.altKey || event.metaKey || event.ctrlKey)
            return false;
        if (completion.open) {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                completion.move(event.key === 'ArrowDown' ? 1 : -1);
                return true;
            }
            if (event.key === 'Escape') {
                completion.hide();
                return true;
            }
            const chosen = (event.key === 'Enter' && !event.shiftKey) || (event.key === 'Tab' && !event.shiftKey) ? completion.chosen() : null;
            if (chosen) {
                this.complete(chosen);
                return true;
            }
        }
        const { value, selectionStart: start, selectionEnd: end } = input;
        let edit = null;
        if (event.key === '{' || event.key === '}')
            edit = typeBrace(value, start, end, event.key);
        else if (event.key === 'Backspace')
            edit = deleteBracePair(value, start, end);
        else if (event.key === 'Tab' && !event.shiftKey) {
            const slot = nextSlot(value, end);
            if (slot === null && this.options.onTabOut) {
                this.options.onTabOut();
                return true;
            }
            input.setSelectionRange(slot ?? value.length, slot ?? value.length);
            return true;
        }
        if (!edit)
            return false;
        this.apply(edit);
        return true;
    }
    onKeyDown = (event) => {
        if (this.latexKey(event) || (!event.isComposing && this.options.onKey?.(event))) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        // ⌘Enter 是「整条写完」：公式先合上，按键继续往外走，由外面收尾。
        const done = event.key === 'Enter' && (event.metaKey || event.ctrlKey);
        if (event.key === 'Escape' || done) {
            event.preventDefault();
            if (!done)
                event.stopPropagation();
            this.options.onFinish();
            return;
        }
        const input = this.input;
        const exit = this.options.onExit;
        const plain = !event.shiftKey && !event.altKey && !event.metaKey && !event.ctrlKey;
        if (exit && plain && input.selectionStart === input.selectionEnd && event.key.startsWith('Arrow')) {
            const caret = input.selectionStart;
            const side = (event.key === 'ArrowLeft' && caret === 0) || (event.key === 'ArrowUp' && !input.value.slice(0, caret).includes('\n'))
                ? -1
                : (event.key === 'ArrowRight' && caret === input.value.length) || (event.key === 'ArrowDown' && !input.value.slice(caret).includes('\n'))
                    ? 1
                    : 0;
            if (side) {
                event.preventDefault();
                event.stopPropagation();
                exit(side);
                return;
            }
        }
        if (event.key === 'Backspace' && input.value === '' && input.selectionStart === 0 && input.selectionEnd === 0) {
            event.preventDefault();
            this.options.onRemove();
        }
    };
}
