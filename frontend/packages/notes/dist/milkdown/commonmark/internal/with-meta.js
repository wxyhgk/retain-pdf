export function withMeta(plugin, meta) {
    Object.assign(plugin, {
        meta: {
            package: '@milkdown/preset-commonmark',
            ...meta,
        },
    });
    return plugin;
}
