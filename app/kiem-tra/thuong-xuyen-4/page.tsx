import type { Metadata } from "next";
import KiemTraTx4Client from "@/components/KiemTraTx4Client";

export const metadata: Metadata = {
  title: "Đề Kiểm Tra Thường Xuyên 4 (Bài 16, 17, 18) — Tin học 10",
  description: "12 câu trắc nghiệm và 3 câu đúng/sai từ Bài 16, 17, 18; chấm theo thang điểm 10 và lưu kết quả vào Google Sheets.",
};

export default function KiemTraTx4Page() {
  return <KiemTraTx4Client />;
}
