const containers = new Map();
/** Registers a block that holds blocks (again under the same name: the later one, in the first one's place). */
export function registerContainer(block) {
    containers.set(block.name, block);
}
/** The container registered under `name`, if any. */
export function containerBlock(name) {
    return containers.get(name);
}
