import type { Question } from "@/lib/types";
import { QUESTION_BANK } from "@/lib/questions";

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

export const TX3_LESSON_IDS = ["bai-17", "bai-18", "bai-19"] as const;

export const TX3_BANK_SIZE = TX3_LESSON_IDS.reduce(
  (total, id) => total + (QUESTION_BANK[id]?.length ?? 0),
  0,
);

function tron<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function taoDeNgauNhienTx3(): Question[] {
  return tron(TX3_LESSON_IDS.flatMap((id) => {
    const bank = QUESTION_BANK[id] ?? [];
    if (bank.length < 5) throw new Error(`Ngân hàng ${id} cần ít nhất 5 câu.`);
    return tron(bank).slice(0, 5);
  }));
}

export const DE_KIEM_TRA_TX3: DeKiemTraThuongXuyen = {
  id: "kiem-tra-tx3",
  title: "Đề Kiểm Tra Thường Xuyên 3 — Tin học 10",
  subtitle: "Đánh giá thường xuyên (Phạm vi: Bài 17, 18, 19)",
  phamVi: "Bài 17 · Biến và lệnh gán · Bài 18 · Các lệnh vào ra đơn giản · Bài 19 · Câu lệnh điều kiện if",
  thoiGianPhut: 16,
  soCau: 15,
  thangDiem: 10,
  questions: [],
};
