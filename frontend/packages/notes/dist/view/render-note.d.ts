/** 画好的一条笔记，还没放进页面。 */
export declare function drawNote(markdown: string): DocumentFragment;
/** 画进 `host`（原来有什么都换掉）。返回：不看了。 */
export declare function renderNote(host: HTMLElement, markdown: string): () => void;
/** 把画好的放进 `host`；太宽的行间公式缩到放得下，栏宽变了再量一次。返回：不看了。 */
export declare function showDrawn(host: HTMLElement, drawn: DocumentFragment): () => void;
