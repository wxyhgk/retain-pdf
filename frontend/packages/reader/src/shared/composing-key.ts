/** 这一下按键是给输入法的（拼音选字时的回车、Esc），输入框不该当成提交或取消。
 *  Safari 在上屏的那一下回车先发 compositionend，isComposing 已经是 false，只剩 keyCode 229 认得出。 */
export function isComposingKey(event: Pick<KeyboardEvent, "isComposing" | "keyCode">): boolean {
  return event.isComposing || event.keyCode === 229;
}
