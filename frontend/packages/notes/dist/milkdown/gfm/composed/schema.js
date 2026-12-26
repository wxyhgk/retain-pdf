import { strikethroughAttr, strikethroughSchema } from '../mark/index.js';
import { extendListItemSchemaForTask, footnoteDefinitionSchema, footnoteReferenceSchema, tableCellSchema, tableHeaderRowSchema, tableHeaderSchema, tableRowSchema, tableSchema, } from '../node/index.js';
/// @internal
export const schema = [
    extendListItemSchemaForTask,
    tableSchema,
    tableHeaderRowSchema,
    tableRowSchema,
    tableHeaderSchema,
    tableCellSchema,
    footnoteDefinitionSchema,
    footnoteReferenceSchema,
    strikethroughAttr,
    strikethroughSchema,
].flat();
