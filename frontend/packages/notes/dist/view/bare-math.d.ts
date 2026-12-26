export type WordPiece = {
    text: string;
} | {
    math: string;
};
export declare function bareMathPieces(text: string): WordPiece[];
