import { tableCellSchema, tableRowSchema } from '../schema.js';
/// @internal
export function addRowWithAlignment(ctx, tr, { map, tableStart, table }, row) {
    const rowPos = Array(row)
        .fill(0)
        .reduce((acc, _, i) => {
        return acc + table.child(i).nodeSize;
    }, tableStart);
    const cells = Array(map.width)
        .fill(0)
        .map((_, col) => {
        const headerCol = table.nodeAt(map.map[col]);
        return tableCellSchema
            .type(ctx)
            .createAndFill({ alignment: headerCol?.attrs.alignment });
    });
    tr.insert(rowPos, tableRowSchema.type(ctx).create(null, cells));
    return tr;
}
