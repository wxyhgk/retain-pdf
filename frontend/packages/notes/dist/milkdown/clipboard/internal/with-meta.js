export function withMeta(plugin, meta) {
    Object.assign(plugin, {
        meta: {
            package: '@milkdown/plugin-clipboard',
            ...meta,
        },
    });
    return plugin;
}
