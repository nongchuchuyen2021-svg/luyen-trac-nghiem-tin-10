import type { Question } from "@/lib/types";
import type { TFQuestion } from "@/lib/types";
import { QUESTION_BANK } from "@/lib/questions";
import { EXTRA_BANK } from "@/lib/extras";

export interface DeKiemTraThuongXuyen {
  id: string;
  title: string;
  subtitle: string;
  phamVi: string;
  thoiGianPhut: number;
  soCau: number;
  thangDiem: number;
  questions: Question[];
}

export const TX3_LESSON_IDS = ["bai-16", "bai-17", "bai-18"] as const;
export const TX3_MCQ_PER_LESSON = 4;
export const TX3_TF_PER_LESSON = 1;
export const TX3_MCQ_COUNT = TX3_LESSON_IDS.length * TX3_MCQ_PER_LESSON;
export const TX3_TF_COUNT = TX3_LESSON_IDS.length * TX3_TF_PER_LESSON;
export const TX3_TOTAL_QUESTIONS = TX3_MCQ_COUNT + TX3_TF_COUNT;
export const TX3_ASSESSMENT_ITEMS = TX3_MCQ_COUNT + TX3_TF_COUNT * 4;
export const TX3_MCQ_POINTS = 7;
export const TX3_TF_POINTS = 3;

export const TX3_MCQ_BANK_SIZE = TX3_LESSON_IDS.reduce(
  (total, id) => total + (QUESTION_BANK[id]?.length ?? 0),
  0,
);
export const TX3_TF_BANK_SIZE = TX3_LESSON_IDS.reduce(
  (total, id) => total + (EXTRA_BANK[id]?.tf.length ?? 0),
  0,
);

export type Tx3ExamQuestion =
  | { kind: "trac-nghiem"; lessonId: string; question: Question }
  | { kind: "dung-sai"; lessonId: string; question: TFQuestion };

function tron<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function taoDeNgauNhienTx3(): Tx3ExamQuestion[] {
  const selected = TX3_LESSON_IDS.flatMap((id) => {
    const mcqBank = QUESTION_BANK[id] ?? [];
    const tfBank = EXTRA_BANK[id]?.tf ?? [];
    if (mcqBank.length < TX3_MCQ_PER_LESSON) {
      throw new Error(`Ngân hàng trắc nghiệm ${id} cần ít nhất ${TX3_MCQ_PER_LESSON} câu.`);
    }
    if (tfBank.length < TX3_TF_PER_LESSON) {
      throw new Error(`Ngân hàng đúng/sai ${id} cần ít nhất ${TX3_TF_PER_LESSON} câu.`);
    }
    return [
      ...tron(mcqBank).slice(0, TX3_MCQ_PER_LESSON).map((question) => ({
        kind: "trac-nghiem" as const,
        lessonId: id,
        question,
      })),
      ...tron(tfBank).slice(0, TX3_TF_PER_LESSON).map((question) => ({
        kind: "dung-sai" as const,
        lessonId: id,
        question,
      })),
    ];
  });
  return tron(selected);
}

export const DE_KIEM_TRA_TX3: DeKiemTraThuongXuyen = {
  id: "kiem-tra-tx3",
  title: "Đề Kiểm Tra Thường Xuyên 3 — Tin học 10",
  subtitle: "Đánh giá thường xuyên (Phạm vi: Bài 16, 17, 18)",
  phamVi: "Bài 16 · Ngôn ngữ lập trình bậc cao và Python · Bài 17 · Biến và lệnh gán · Bài 18 · Các lệnh vào ra đơn giản",
  thoiGianPhut: 16,
  soCau: TX3_TOTAL_QUESTIONS,
  thangDiem: 10,
  questions: [],
};
