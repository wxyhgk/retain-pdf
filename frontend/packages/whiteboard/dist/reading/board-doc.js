export const EMPTY_BOARD = { elements: [], images: {}, lessons: [], view: null };
/** 两边都改过（两个窗口开着同一本书）：同一个元素留版本新的，只有一边有的都留下——宁可多，不丢。 */
export function mergeBoards(mine, theirs) {
    const other = new Map(theirs.elements.map((element) => [element.id, element]));
    const elements = mine.elements.map((element) => {
        const twin = other.get(element.id);
        other.delete(element.id);
        return twin && twin.version > element.version ? twin : element;
    });
    const lessons = new Map([...theirs.lessons, ...mine.lessons].map((lesson) => [lesson.id, lesson]));
    return {
        elements: [...elements, ...other.values()],
        images: { ...theirs.images, ...mine.images },
        lessons: [...lessons.values()],
        view: mine.view,
    };
}
