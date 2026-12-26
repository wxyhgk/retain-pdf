import type { ReaderStudyVersion } from "../contracts/session.js";
export type StudyMaking = {
    phase: "idle" | "making" | "failed";
    /** 没做成的原因。 */
    error: string;
    /** 这次做好的那一份（列表是打开书时读的，里面还没有它）。 */
    made: ReaderStudyVersion | null;
    start: () => void;
    /** 没做成的那句不看了。 */
    dismiss: () => void;
};
/** ready：有译文、还没有学习版（不是的话不用问有没有正在做的）。 */
export declare function useStudyMaking({ documentId, ready, onMade }: {
    documentId: string;
    ready: boolean;
    onMade: (study: ReaderStudyVersion) => void;
}): StudyMaking;
//# sourceMappingURL=use-study-making.d.ts.map