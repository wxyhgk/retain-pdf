import { emphasisKeymap, inlineCodeKeymap, strongKeymap } from '../mark/index.js';
import { blockquoteKeymap, bulletListKeymap, codeBlockKeymap, hardbreakKeymap, headingKeymap, listItemKeymap, orderedListKeymap, paragraphKeymap, } from '../node/index.js';
/// @internal
export const keymap = [
    blockquoteKeymap,
    codeBlockKeymap,
    hardbreakKeymap,
    headingKeymap,
    listItemKeymap,
    orderedListKeymap,
    bulletListKeymap,
    paragraphKeymap,
    emphasisKeymap,
    inlineCodeKeymap,
    strongKeymap,
].flat();
