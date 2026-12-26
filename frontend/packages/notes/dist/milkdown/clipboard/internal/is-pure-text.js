export function isPureText(content) {
    if (!content)
        return false;
    if (Array.isArray(content)) {
        if (content.length > 1)
            return false;
        return isPureText(content[0]);
    }
    const child = content.content;
    if (child)
        return isPureText(child);
    return content.type === 'text';
}
