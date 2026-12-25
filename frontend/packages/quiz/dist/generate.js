import { PROMPT_VERSION, quizPrompt, retryPrompt } from "./prompt.js";
import { fingerprint, newId, squash } from "./text.js";
import { checkQuestion, readQuestions } from "./validate.js";
export const MAX_ROUNDS = 3;
/** 题干和答案一样就是同一道题。 */
export function contentHash(question) {
    const answer = question.kind === "choice"
        ? question.options.map((option) => `${option.correct ? "+" : "-"}${squash(option.text)}`).sort().join("|")
        : question.kind === "fill" ? question.blanks.map((blank) => blank.accept.map(squash).sort().join("/")).join("|") : squash(question.answer);
    return fingerprint([question.kind, squash(question.stem), answer].join("\n"));
}
/** 模型爱把对的写在第一个：按指纹换个位置，存下来以后就不再动。 */
function placeOptions(question, hash) {
    const right = question.options.findIndex((option) => option.correct);
    if (right < 0)
        return question.options;
    const options = question.options.filter((_, index) => index !== right);
    options.splice(parseInt(hash.slice(-6), 16) % question.options.length, 0, question.options[right]);
    return options;
}
/** 回过了检查的题；一道都没过时是空的，problems 是最后一轮的原因。第一轮之后问不成了，有几道算几道。 */
export async function generateQuestions({ material, documentId, ask, mathError, known = [], onRound, onAccepted, now = () => new Date() }) {
    const questions = [];
    const seen = new Set(known.map((question) => question.contentHash));
    let rejected = [];
    for (let round = 1; round <= MAX_ROUNDS; round += 1) {
        onRound?.(round);
        const avoid = [...known, ...questions].map((question) => question.stem);
        let answer;
        try {
            answer = await ask(round === 1 ? quizPrompt(material, avoid) : retryPrompt(material, rejected, avoid));
        }
        catch (error) {
            if (questions.length)
                break;
            throw error;
        }
        let raws;
        try {
            raws = readQuestions(answer.text);
        }
        catch (error) {
            const problems = [error instanceof Error ? error.message : String(error)];
            rejected = rejected.some(({ raw }) => raw !== null) ? rejected.map((entry) => ({ ...entry, problems })) : [{ raw: null, problems }];
            continue;
        }
        const wanted = rejected.some(({ raw }) => raw !== null) ? rejected.length : raws.length;
        rejected = [];
        const accepted = [];
        for (const raw of raws.slice(0, wanted)) {
            const { question, problems } = await checkQuestion(raw, material, mathError);
            const hash = question ? contentHash(question) : "";
            if (!question || seen.has(hash)) {
                rejected.push({ raw, problems: question ? ["和已经出过的题一样"] : problems });
                continue;
            }
            seen.add(hash);
            accepted.push({
                ...question,
                options: placeOptions(question, hash),
                id: newId("q"),
                documentId,
                origin: "ai",
                generator: { model: answer.model, promptVersion: PROMPT_VERSION },
                contentHash: hash,
                focus: material.focus,
                createdAt: now().toISOString(),
            });
        }
        if (accepted.length) {
            questions.push(...accepted);
            onAccepted?.(accepted);
        }
        if (!rejected.length)
            break;
    }
    return { questions, problems: [...new Set(rejected.flatMap(({ problems }) => problems))] };
}
