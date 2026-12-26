/** @retainpdf/notes：笔记的编辑和显示。边界、来历见 README.md。 */
export { NoteEditor, type NoteEditorProps } from './react/NoteEditor.js';
export { NoteView, type NoteViewProps } from './react/NoteView.js';
export { NoteDiff, type NoteDiffProps } from './react/NoteDiff.js';
export { mergeNotes, preloadNoteEditor } from './react/chunks.js';
export type { NoteMix } from './markdown/three-way-merge.js';
