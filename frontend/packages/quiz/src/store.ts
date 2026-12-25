// 存题和作答的端口，和两个实现：浏览器的 IndexedDB、内存（测试、存不了时顶着用）。
// 排期不存，从作答重放。以后换成后端，照这个端口再写一个就行。
import type { Attempt, Question } from "./types.js";

export type LearningRecords = { questions: Question[]; attempts: Attempt[] };

export type LearningStorePort = {
  /** 一本书的题（先加的在前）和它们的作答。 */
  load: (documentId: string) => Promise<LearningRecords>;
  /** 加题、加作答，一次存成或者都没存；编号一样的盖掉。没存成抛错。 */
  save: (records: Partial<LearningRecords>) => Promise<void>;
  /** 删一道题，连它的作答。撤销就把删掉的再 save 回来。 */
  remove: (questionId: string) => Promise<void>;
};

const byTime = (records: LearningRecords): LearningRecords => ({
  questions: records.questions.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
  attempts: records.attempts.sort((a, b) => a.at.localeCompare(b.at)),
});

export function createMemoryStore(): LearningStorePort {
  const questions = new Map<string, Question>();
  const attempts = new Map<string, Attempt>();
  return {
    load: async (documentId) => {
      const mine = [...questions.values()].filter((question) => question.documentId === documentId);
      const ids = new Set(mine.map((question) => question.id));
      return byTime({ questions: mine, attempts: [...attempts.values()].filter((attempt) => ids.has(attempt.questionId)) });
    },
    save: async (records) => {
      for (const question of records.questions ?? []) questions.set(question.id, question);
      for (const attempt of records.attempts ?? []) attempts.set(attempt.id, attempt);
    },
    remove: async (questionId) => {
      questions.delete(questionId);
      for (const attempt of [...attempts.values()]) if (attempt.questionId === questionId) attempts.delete(attempt.id);
    },
  };
}

const DATABASE = "retainpdf-learning";
const VERSION = 1;

const result = <T>(request: IDBRequest<T>): Promise<T> => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

/** 存不进去的原因说成人话。 */
function readable(error: unknown): Error {
  const name = (error as { name?: string } | null)?.name;
  if (name === "QuotaExceededError") return new Error("浏览器给的空间满了");
  if (name === "InvalidStateError" || name === "SecurityError") return new Error("浏览器不让存（隐私窗口，或关了网站数据）");
  return error instanceof Error && error.message ? error : new Error("浏览器没存成");
}

export function createIndexedDbStore(factory: () => IDBFactory | undefined = () => globalThis.indexedDB): LearningStorePort {
  let opening: Promise<IDBDatabase> | null = null;
  const open = (): Promise<IDBDatabase> => {
    opening ??= new Promise<IDBDatabase>((resolve, reject) => {
      const indexedDB = factory();
      if (!indexedDB) throw new Error("这个浏览器不能在本机存东西");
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
  const run = async <T>(mode: IDBTransactionMode, work: (transaction: IDBTransaction) => Promise<T> | T): Promise<T> => {
    try {
      const transaction = (await open()).transaction(["questions", "attempts"], mode);
      const finished = new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error);
        transaction.onerror = () => reject(transaction.error);
      });
      const [value] = await Promise.all([work(transaction), finished]);
      return value;
    } catch (error) {
      throw readable(error);
    }
  };
  return {
    load: (documentId) => run("readonly", async (transaction) => {
      const questions = await result(transaction.objectStore("questions").index("documentId").getAll(documentId) as IDBRequest<Question[]>);
      const index = transaction.objectStore("attempts").index("questionId");
      const attempts = await Promise.all(questions.map((question) => result(index.getAll(question.id) as IDBRequest<Attempt[]>)));
      return byTime({ questions, attempts: attempts.flat() });
    }),
    save: (records) => run("readwrite", (transaction) => {
      for (const question of records.questions ?? []) transaction.objectStore("questions").put(question);
      for (const attempt of records.attempts ?? []) transaction.objectStore("attempts").put(attempt);
    }),
    remove: (questionId) => run("readwrite", async (transaction) => {
      transaction.objectStore("questions").delete(questionId);
      const store = transaction.objectStore("attempts");
      for (const key of await result(store.index("questionId").getAllKeys(questionId))) store.delete(key);
    }),
  };
}
