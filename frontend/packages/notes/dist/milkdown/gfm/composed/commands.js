// 来自 RetainNote 用的 Milkdown fork（MIT，Copyright (c) 2020-present Mirone）：packages/plugins/preset-gfm/src/composed/commands.ts @ e4ecfb6c
import { toggleStrikethroughCommand } from '../mark/index.js';
import { addColAfterCommand, addColBeforeCommand, addRowAfterCommand, addRowBeforeCommand, deleteSelectedCellsCommand, exitTable, goToNextTableCellCommand, goToPrevTableCellCommand, insertTableCommand, moveColCommand, moveRowCommand, selectColCommand, selectRowCommand, selectTableCommand, setAlignCommand, } from '../node/index.js';
/// @internal
export const commands = [
    goToNextTableCellCommand,
    goToPrevTableCellCommand,
    exitTable,
    insertTableCommand,
    moveRowCommand,
    moveColCommand,
    selectRowCommand,
    selectColCommand,
    selectTableCommand,
    deleteSelectedCellsCommand,
    addRowBeforeCommand,
    addRowAfterCommand,
    addColBeforeCommand,
    addColAfterCommand,
    setAlignCommand,
    toggleStrikethroughCommand,
];
