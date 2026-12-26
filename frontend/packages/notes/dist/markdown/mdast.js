/**
 * 搬来的 remark 插件原来是没有类型的 .mjs，这里给它们一份够用的宽类型：节点就是带 `type` 的对象，
 * `this` 是 unified 的处理器（只用到它的 `data()`）。
 */
/** 插件用的 `this.data()`。 */
export function remarkData(processor) {
    return processor.data();
}
