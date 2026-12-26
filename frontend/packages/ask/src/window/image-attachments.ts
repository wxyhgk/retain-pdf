// 输入框的图片附件：贴的、拖的、宿主塞进来的截图都走它。2026-12-26 从 blocks.tsx 挪出来。
import { SimpleImageAttachmentAdapter } from "@assistant-ui/react";

/** 自带 agent 只认 png / jpeg / webp / gif，单张最好 4MB 以内（Anthropic 单张约 5MB 上限；后端 11-26 说的）。 */
export const ASK_IMAGE_TYPES = "image/png,image/jpeg,image/webp,image/gif";
export const ASK_IMAGE_MAX_BYTES = 4 * 1024 * 1024;

export class AskImageAttachmentAdapter extends SimpleImageAttachmentAdapter {
  public override accept = ASK_IMAGE_TYPES;

  public override async add(state: { file: File }) {
    if (!ASK_IMAGE_TYPES.split(",").includes(state.file.type)) throw new Error("只能贴 PNG、JPEG、WebP、GIF 图片");
    if (state.file.size > ASK_IMAGE_MAX_BYTES) throw new Error("图片太大（超过 4MB），先压一下再贴");
    return super.add(state);
  }
}
