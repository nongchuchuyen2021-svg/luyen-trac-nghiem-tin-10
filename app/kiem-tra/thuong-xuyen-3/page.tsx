import type { Metadata } from "next";
import KiemTraTx3Client from "@/components/KiemTraTx3Client";

export const metadata: Metadata = {
  title: "Đề Kiểm Tra Thường Xuyên 3 (Bài 17, 18, 19) — Tin học 10",
  description: "15 câu trắc nghiệm Bài 17, 18, 19; 16 phút, chấm tự động và lưu kết quả vào Google Sheets.",
};

export default function KiemTraTx3Page() {
  return <KiemTraTx3Client />;
}
