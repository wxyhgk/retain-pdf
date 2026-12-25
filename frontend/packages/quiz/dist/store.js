const byTime = (records) => ({
    questions: records.questions.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    attempts: records.attempts.sort((a, b) => a.at.localeCompare(b.at)),
});
export function createMemoryStore() {
    const questions = new Map();
    const attempts = new Map();
    return {
        load: async (documentId) => {
            const mine = [...questions.values()].filter((question) => question.documentId === documentId);
            const ids = new Set(mine.map((question) => question.id));
            return byTime({ questions: mine, attempts: [...attempts.values()].filter((attempt) => ids.has(attempt.questionId)) });
        },
        save: async (records) => {
            for (const question of records.questions ?? [])
                questions.set(question.id, question);
            for (const attempt of records.attempts ?? [])
                attempts.set(attempt.id, attempt);
        },
        remove: async (questionId) => {
            questions.delete(questionId);
            for (const attempt of [...attempts.values()])
                if (attempt.questionId === questionId)
                    attempts.delete(attempt.id);
        },
    };
}
const DATABASE = "retainpdf-learning";
const VERSION = 1;
const result = (request) => new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
});
/** 存不进去的原因说成人话。 */
function readable(error) {
    const name = error?.name;
    if (name === "QuotaExceededError")
        return new Error("浏览器给的空间满了");
    if (name === "InvalidStateError" || name === "SecurityError")
        return new Error("浏览器不让存（隐私窗口，或关了网站数据）");
    return error instanceof Error && error.message ? error : new Error("浏览器没存成");
}
export function createIndexedDbStore(factory = () => globalThis.indexedDB) {
    let opening = null;
    const open = () => {
        opening ??= new Promise((resolve, reject) => {
            const indexedDB = factory();
            if (!indexedDB)
                throw new Error("这个浏览器不能在本机存东西");
            const request = indexedDB.open(DATABASE, VERSION);
            request.onupgradeneeded = () => {
                request.result.createObjectStore("questions", { keyPath: "id" }).createIndex("documentId", "documentId");
                request.result.createObjectStore("attempts", { keyPath: "id" }).createIndex("questionId", "questionId");
            };
            request.onerror = () => reject(request.error);
            request.onblocked = () => reject(new Error("另一个标签页占着题库，关掉它再试"));
            request.onsuccess = () => {
                const database = request.result;
                // 别的标签页要升级、浏览器自己断开：下次用再开。
                const drop = () => { opening = null; };
                database.onversionchange = () => { database.close(); drop(); };
                database.onclose = drop;
                resolve(database);
            };
        });
        opening.catch(() => { opening = null; });
        return opening;
    };
    const run = async (mode, work) => {
        try {
            const transaction = (await open()).transaction(["questions", "attempts"], mode);
            const finished = new Promise((resolve, reject) => {
                transaction.oncomplete = () => resolve();
                transaction.onabort = () => reject(transaction.error);
                transaction.onerror = () => reject(transaction.error);
            });
            const [value] = await Promise.all([work(transaction), finished]);
            return value;
        }
        catch (error) {
            throw readable(error);
        }
    };
    return {
        load: (documentId) => run("readonly", async (transaction) => {
            const questions = await result(transaction.objectStore("questions").index("documentId").getAll(documentId));
            const index = transaction.objectStore("attempts").index("questionId");
            const attempts = await Promise.all(questions.map((question) => result(index.getAll(question.id))));
            return byTime({ questions, attempts: attempts.flat() });
        }),
        save: (records) => run("readwrite", (transaction) => {
            for (const question of records.questions ?? [])
                transaction.objectStore("questions").put(question);
            for (const attempt of records.attempts ?? [])
                transaction.objectStore("attempts").put(attempt);
        }),
        remove: (questionId) => run("readwrite", async (transaction) => {
            transaction.objectStore("questions").delete(questionId);
            const store = transaction.objectStore("attempts");
            for (const key of await result(store.index("questionId").getAllKeys(questionId)))
                store.delete(key);
        }),
    };
}
