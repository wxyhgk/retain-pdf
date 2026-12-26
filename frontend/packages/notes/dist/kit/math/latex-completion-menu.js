// 来自 RetainNote（MIT）：packages/editor-kit/math/latex-completion-menu.ts @ 6f88550e
import { renderMathHtml } from '../../math/render.js';
import { completeLatex, latexCommands } from './latex-assist.js';
/**
 * The list of commands that complete what is typed after a backslash, each
 * with what it draws. It floats under the caret; the field it serves keeps
 * the focus and sends it the keys (`move`, `chosen`).
 */
export class LatexCompletionMenu {
    root;
    items = [];
    index = 0;
    pick;
    /** Where the caret is now: it moves with scrolling and with the editor's own scroll to the caret. */
    caret = null;
    frame = 0;
    constructor(pick) {
        this.pick = pick;
        this.root = document.createElement('div');
        this.root.className = 'note-latex';
        this.root.setAttribute('role', 'listbox');
        this.root.setAttribute('aria-label', 'LaTeX 命令');
        this.root.hidden = true;
        // The field keeps the focus; a click picks.
        this.root.addEventListener('mousedown', (event) => {
            event.preventDefault();
            const row = event.target.closest('[data-index]');
            if (row)
                this.pick(this.items[Number(row.dataset.index)]);
        });
        document.body.append(this.root);
        window.addEventListener('scroll', this.follow, true);
        window.addEventListener('resize', this.follow);
    }
    get open() {
        return !this.root.hidden;
    }
    /**
     * Offers the commands that complete `prefix`, under the caret (`caret`
     * says where it is in the viewport); hides when there are none.
     */
    show(prefix, caret) {
        const items = completeLatex(prefix, latexCommands());
        if (!items.length) {
            this.hide();
            return;
        }
        const same = items.length === this.items.length && items.every((item, at) => item.name === this.items[at].name);
        this.items = items;
        if (!same) {
            this.index = 0;
            this.draw();
        }
        // Unseen until placed, so it does not flash where it last was.
        if (!this.open)
            this.root.style.visibility = 'hidden';
        this.root.hidden = false;
        this.caret = caret;
        this.follow();
    }
    hide() {
        this.root.hidden = true;
        this.items = [];
        this.caret = null;
    }
    /** ↑ or ↓. */
    move(delta) {
        if (!this.items.length)
            return;
        this.index = (this.index + delta + this.items.length) % this.items.length;
        this.mark();
    }
    /** What Enter or Tab takes. */
    chosen() {
        return this.items[this.index] ?? null;
    }
    destroy() {
        window.removeEventListener('scroll', this.follow, true);
        window.removeEventListener('resize', this.follow);
        cancelAnimationFrame(this.frame);
        this.root.remove();
    }
    /** Placed once the page has settled, after the editor scrolls to the caret. */
    follow = () => {
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => {
            if (this.open && this.caret)
                this.place(this.caret());
        });
    };
    draw() {
        this.root.replaceChildren(...this.items.map((item, at) => {
            const row = document.createElement('div');
            row.className = 'note-latex-item';
            row.setAttribute('role', 'option');
            row.dataset.index = String(at);
            const name = document.createElement('span');
            name.className = 'note-latex-name';
            name.textContent = item.name;
            const drawn = document.createElement('span');
            drawn.className = 'note-latex-preview';
            if (item.preview) {
                const { html, error } = renderMathHtml(item.preview, false);
                if (!error)
                    drawn.innerHTML = html;
            }
            row.append(name, drawn);
            return row;
        }));
        this.mark();
    }
    mark() {
        this.root.querySelectorAll('.note-latex-item').forEach((row, at) => {
            const selected = at === this.index;
            row.classList.toggle('is-selected', selected);
            row.setAttribute('aria-selected', String(selected));
            if (selected)
                row.scrollIntoView({ block: 'nearest' });
        });
    }
    place(caret) {
        const margin = 8;
        const { offsetWidth: width, offsetHeight: height } = this.root;
        const left = Math.max(margin, Math.min(caret.left, window.innerWidth - width - margin));
        const below = caret.bottom + 4;
        const top = below + height > window.innerHeight - margin ? Math.max(margin, caret.top - height - 4) : below;
        this.root.style.left = `${left}px`;
        this.root.style.top = `${top}px`;
        this.root.style.visibility = '';
    }
}
