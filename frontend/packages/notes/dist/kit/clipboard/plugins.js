import { Plugin } from '@milkdown/prose/state';
import { $prose } from '@milkdown/utils';
import { setClipboardPlace } from '../../milkdown/clipboard/index.js';
import { closeWholeEnds, placePasted } from './fit.js';
/** The editor's pastes fitted to where they go (fit.ts): the clipboard's placing (a table's cell, a heading), its slices' ends. */
export const pasteFitPlugins = [
    $prose((ctx) => {
        setClipboardPlace(ctx, placePasted);
        return new Plugin({ props: { transformPasted: (slice) => closeWholeEnds(slice) } });
    }),
];
