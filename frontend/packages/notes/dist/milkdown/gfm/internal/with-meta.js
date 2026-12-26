export function withMeta(plugin, meta) {
    Object.assign(plugin, {
        meta: {
            package: '@milkdown/preset-gfm',
            ...meta,
        },
    });
    return plugin;
}
