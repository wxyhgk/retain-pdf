import { SimpleImageAttachmentAdapter } from "@assistant-ui/react";
/** 自带 agent 只认 png / jpeg / webp / gif，单张最好 4MB 以内（Anthropic 单张约 5MB 上限；后端 11-26 说的）。 */
export declare const ASK_IMAGE_TYPES = "image/png,image/jpeg,image/webp,image/gif";
export declare const ASK_IMAGE_MAX_BYTES: number;
export declare class AskImageAttachmentAdapter extends SimpleImageAttachmentAdapter {
    accept: string;
    add(state: {
        file: File;
    }): Promise<import("@assistant-ui/core").PendingAttachment>;
}
