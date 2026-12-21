"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  DE_KIEM_TRA_TX4,
  taoDeNgauNhienTx4,
  TX4_MCQ_BANK_SIZE,
  TX4_TF_BANK_SIZE,
  TX4_MCQ_COUNT,
  TX4_TF_COUNT,
  TX4_MCQ_POINTS,
  TX4_TF_POINTS,
  TX4_ASSESSMENT_ITEMS,
} from "@/data/de-kiem-tra/thuong-xuyen-4";
import type { Question, TFQuestion } from "@/lib/types";
import { tronPhuongAn } from "@/lib/tron-phuong-an";
import { soGiayTx2ConLai, theoDoiTabTx2 } from "@/lib/tx2-visibility";
import { getHocSinh, saveHocSinh, hopLe, chuanHoa } from "@/lib/hocsinh";
import { playCorrect, playWrong, playCelebration, playClick } from "@/lib/sound";
import Confetti from "@/components/Confetti";
import NopBai from "@/components/NopBai";

const OPTION_LABELS = ["A", "B", "C", "D"];

type CauDaTron =
  | {
      kind: "trac-nghiem";
      question: Question;
      shuffledOptions: string[];
      correctIndex: number;
      lessonTag: string;
    }
  | {
      kind: "dung-sai";
      question: TFQuestion;
      lessonTag: string;
    };

type CauTraLoi =
  | { kind: "trac-nghiem"; selected: number | null }
  | { kind: "dung-sai"; selected: (boolean | null)[] };

const DIEM_DUNG_SAI = [0, 0.1, 0.25, 0.5, 1] as const;
const LABELS_DUNG_SAI = ["a", "b", "c", "d"];

function taoDapAnTrong(de: CauDaTron[]): CauTraLoi[] {
  return de.map((cau) => cau.kind === "trac-nghiem"
    ? { kind: "trac-nghiem", selected: null }
    : { kind: "dung-sai", selected: new Array(cau.question.statements.length).fill(null) });
}

function laCauDaHoanThanh(cau: CauTraLoi): boolean {
  return cau.kind === "trac-nghiem"
    ? cau.selected !== null
    : cau.selected.every((value) => value !== null);
}

function demYChuaTraLoi(de: CauDaTron[], dapAn: CauTraLoi[]): number {
  return de.reduce((total, cau, index) => {
    const answer = dapAn[index];
    if (!answer) return total + (cau.kind === "dung-sai" ? cau.question.statements.length : 1);
    if (answer.kind === "trac-nghiem") return total + (answer.selected === null ? 1 : 0);
    return total + answer.selected.filter((value) => value === null).length;
  }, 0);
}

function getLessonTag(lessonId: string): string {
  if (lessonId === "bai-16") return "Bài 16 · Ngôn ngữ lập trình & Python";
  if (lessonId === "bai-17") return "Bài 17 · Biến và lệnh gán";
  if (lessonId === "bai-18") return "Bài 18 · Lệnh vào ra";
  return "Tin học 10";
}

function tronDe(): CauDaTron[] {
  return taoDeNgauNhienTx4().map((item) => item.kind === "trac-nghiem"
    ? {
        ...item,
        ...tronPhuongAn(item.question),
        lessonTag: getLessonTag(item.lessonId),
      }
    : {
        ...item,
        lessonTag: getLessonTag(item.lessonId),
      });
}

function dinhDangGio(giay: number): string {
  const m = Math.floor(giay / 60);
  const s = giay % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function lamTronDiem(d: number): string {
  return (Math.round(d * 100) / 100).toFixed(2).replace(".", ",");
}

export default function KiemTraTx4Client() {
  const [giaiDoan, setGiaiDoan] = useState<"gioi-thieu" | "dang-lam" | "da-nop">("gioi-thieu");
  const [hoTen, setHoTen] = useState("");
  const [lop, setLop] = useState("");
  const [de, setDe] = useState<CauDaTron[]>([]);
  const [cauHienTai, setCauHienTai] = useState(0);
  const [dapAnDaChon, setDapAnDaChon] = useState<CauTraLoi[]>([]);
  const [giayConLai, setGiayConLai] = useState(DE_KIEM_TRA_TX4.thoiGianPhut * 60);
  const [hoiXacNhanNop, setHoiXacNhanNop] = useState(false);
  const [thoiGianBatDau, setThoiGianBatDau] = useState<number>(0);
  const [thoiGianHoanThanh, setThoiGianHoanThanh] = useState<string>("");
  const [soLanDoiDe, setSoLanDoiDe] = useState(0);
  const [tabDangAn, setTabDangAn] = useState(false);

  const cauHoiRef = useRef<HTMLDivElement>(null);
  const deHienTaiRef = useRef<CauDaTron[]>([]);
  const hetGioLucRef = useRef(0);
  const daNopRef = useRef(false);

  // Tự động nạp thông tin học sinh từ localStorage
  useEffect(() => {
    const hs = getHocSinh();
    if (hs) {
      setHoTen(hs.hoTen);
      setLop(hs.lop);
    }
  }, []);

  // Đếm ngược thời gian
  useEffect(() => {
    if (giaiDoan !== "dang-lam") return;
    const timer = setInterval(() => {
      setGiayConLai(soGiayTx2ConLai(hetGioLucRef.current));
    }, 1000);
    return () => clearInterval(timer);
  }, [giaiDoan]);

  // Chỉ đổi đề trong lúc làm; không tự nộp hay ghi điểm cho đề vừa hủy.
  useEffect(() => {
    if (giaiDoan !== "dang-lam") return;
    return theoDoiTabTx2(document, (hidden) => {
      if (daNopRef.current) return;
      setTabDangAn(hidden);
      const remaining = soGiayTx2ConLai(hetGioLucRef.current);
      setGiayConLai(remaining);
      if (!hidden || remaining === 0) return;
      const boDe = tronDe();
      deHienTaiRef.current = boDe;
      setDe(boDe);
      setDapAnDaChon(taoDapAnTrong(boDe));
      setCauHienTai(0);
      setHoiXacNhanNop(false);
      setSoLanDoiDe((n) => n + 1);
    });
  }, [giaiDoan]);

  // Hết giờ tự động nộp bài
  useEffect(() => {
    if (giaiDoan === "dang-lam" && giayConLai === 0 && !tabDangAn) {
      nopBai();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [giayConLai, giaiDoan, tabDangAn]);

  // Cuộn mượt đến câu hỏi
  useEffect(() => {
    if (cauHoiRef.current) {
      cauHoiRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [cauHienTai]);

  const thongTinHopLe = hopLe({ hoTen, lop });

  function batDauLamBai() {
    if (!thongTinHopLe) return;
    const hs = chuanHoa({ hoTen, lop });
    saveHocSinh(hs);
    setHoTen(hs.hoTen);
    setLop(hs.lop);

    playClick();
    const boDe = tronDe();
    const batDauLuc = Date.now();
    deHienTaiRef.current = boDe;
    hetGioLucRef.current = batDauLuc + DE_KIEM_TRA_TX4.thoiGianPhut * 60 * 1000;
    daNopRef.current = false;
    setSoLanDoiDe(0);
    setTabDangAn(false);
    setDe(boDe);
    setDapAnDaChon(taoDapAnTrong(boDe));
    setCauHienTai(0);
    setGiayConLai(DE_KIEM_TRA_TX4.thoiGianPhut * 60);
    setThoiGianBatDau(batDauLuc);
    setHoiXacNhanNop(false);
    setGiaiDoan("dang-lam");
  }

  function chonDapAn(phuongAnIndex: number) {
    playClick();
    setDapAnDaChon((prev) => prev.map((answer, index) =>
      index === cauHienTai && answer.kind === "trac-nghiem"
        ? { ...answer, selected: phuongAnIndex }
        : answer,
    ));
  }

  function chonDungSai(statementIndex: number, value: boolean) {
    playClick();
    setDapAnDaChon((prev) => prev.map((answer, index) => {
      if (index !== cauHienTai || answer.kind !== "dung-sai") return answer;
      const selected = [...answer.selected];
      selected[statementIndex] = value;
      return { ...answer, selected };
    }));
  }

  const soCauDaHoanThanh = useMemo(
    () => dapAnDaChon.filter(laCauDaHoanThanh).length,
    [dapAnDaChon],
  );
  const soCauChuaLam = de.length - soCauDaHoanThanh;
  const soYChuaTraLoi = useMemo(
    () => demYChuaTraLoi(de, dapAnDaChon),
    [de, dapAnDaChon],
  );

  const ketQua = useMemo(() => {
    if (de.length === 0) {
      return { soCauDung: 0, soTracNghiemDung: 0, soYDungSaiDung: 0, diemTracNghiem: 0, diemDungSai: 0, diem: 0 };
    }
    let soTracNghiemDung = 0;
    let soYDungSaiDung = 0;
    let diemDungSai = 0;
    de.forEach((cau, index) => {
      const answer = dapAnDaChon[index];
      if (cau.kind === "trac-nghiem" && answer?.kind === "trac-nghiem") {
        if (answer.selected === cau.correctIndex) soTracNghiemDung += 1;
      } else if (cau.kind === "dung-sai" && answer?.kind === "dung-sai") {
        const correctItems = cau.question.statements.reduce((count, statement, itemIndex) =>
          count + (answer.selected[itemIndex] !== null && answer.selected[itemIndex] === statement.answer ? 1 : 0),
        0);
        soYDungSaiDung += correctItems;
        diemDungSai += DIEM_DUNG_SAI[correctItems] ?? 0;
      }
    });
    const diemTracNghiem = soTracNghiemDung * (TX4_MCQ_POINTS / TX4_MCQ_COUNT);
    const d = diemTracNghiem + diemDungSai;
    return {
      soCauDung: soTracNghiemDung + soYDungSaiDung,
      soTracNghiemDung,
      soYDungSaiDung,
      diemTracNghiem,
      diemDungSai,
      diem: Math.round(d * 100) / 100,
    };
  }, [de, dapAnDaChon]);

  function nopBai() {
    if (giaiDoan !== "dang-lam" || document.hidden || daNopRef.current) return;
    daNopRef.current = true;
    playClick();
    const tgGiay = Math.max(1, Math.round((Date.now() - thoiGianBatDau) / 1000));
    setThoiGianHoanThanh(dinhDangGio(tgGiay));
    setGiaiDoan("da-nop");
    setHoiXacNhanNop(false);

    if (ketQua.diem >= 8.0) {
      playCelebration();
    } else if (ketQua.diem >= 5.0) {
      playCorrect();
    } else {
      playWrong();
    }

  }

  // =========================================================================
  // GIAI ĐOẠN 1: MÀN HÌNH BẮT ĐẦU VÀ NHẬP THÔNG TIN
  // =========================================================================
  if (giaiDoan === "gioi-thieu") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 font-mono text-xs font-medium text-ink-soft shadow-sm transition hover:border-ink/20 hover:text-ink"
          >
            ← Trang chủ
          </Link>
          <Link
            href="/kiem-tra"
            className="inline-flex items-center gap-1.5 rounded-full border border-grape/20 bg-grape/5 px-3.5 py-1.5 font-mono text-xs font-semibold text-grape transition hover:bg-grape/10"
          >
            🎯 Tất cả bài kiểm tra
          </Link>
        </div>

        <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/5 pb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-grape/10 px-3 py-1 font-mono text-xs font-bold text-grape">
              📝 ĐÁNH GIÁ THƯỜNG XUYÊN SỐ 4
            </span>
            <span className="font-mono text-xs font-medium text-ink-soft">
              Năm học 2024 — 2025 · Tin học 10
            </span>
          </div>

          <div className="mt-5">
            <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
              {DE_KIEM_TRA_TX4.title}
            </h1>
            <p className="mt-2 text-sm text-ink-soft leading-relaxed">
              {DE_KIEM_TRA_TX4.subtitle}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-ink/5 bg-cream p-3 text-center">
              <span className="font-mono text-xs text-ink-soft">Số lượng câu</span>
              <p className="mt-0.5 font-display text-xl font-bold text-ink">
                {DE_KIEM_TRA_TX4.soCau} <span className="text-xs font-normal text-ink-soft">câu</span>
              </p>
            </div>
            <div className="rounded-2xl border border-ink/5 bg-cream p-3 text-center">
              <span className="font-mono text-xs text-ink-soft">Thời gian</span>
              <p className="mt-0.5 font-display text-xl font-bold text-ink">
                {DE_KIEM_TRA_TX4.thoiGianPhut} <span className="text-xs font-normal text-ink-soft">phút</span>
              </p>
            </div>
            <div className="rounded-2xl border border-ink/5 bg-cream p-3 text-center">
              <span className="font-mono text-xs text-ink-soft">Thang điểm</span>
              <p className="mt-0.5 font-display text-xl font-bold text-mint-deep">
                10,0 <span className="text-xs font-normal text-ink-soft">điểm</span>
              </p>
            </div>
            <div className="rounded-2xl border border-ink/5 bg-cream p-3 text-center">
              <span className="font-mono text-xs text-ink-soft">Lưu kết quả</span>
              <p className="mt-0.5 font-display text-xs font-bold text-grape">
                Google Sheets
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-ink/10 bg-slate-50/70 p-4">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-ink-soft">Phạm vi kiến thức (12 trắc nghiệm + 3 đúng/sai):</h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-ink-soft">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-grape" />
                <span>
                  <strong>Bài 16 (4 trắc nghiệm + 1 đúng/sai):</strong> Ngôn ngữ lập trình bậc cao, đặc điểm Python, hai chế độ làm việc (tương tác và soạn thảo)
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-bubble" />
                <span>
                  <strong>Bài 17 (4 trắc nghiệm + 1 đúng/sai):</strong> Biến, lệnh gán, tên biến và phép toán Python
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" />
                <span>
                  <strong>Bài 18 (4 trắc nghiệm + 1 đúng/sai):</strong> input(), print(), chuyển kiểu dữ liệu và tham số sep/end
                </span>
              </li>
            </ul>
          </div>

          {/* CƠ CHẾ BỐC ĐỀ NGẪU NHIÊN VÀ BẢO MẬT PHÒNG MÁY */}
          <div className="mt-6 rounded-2xl border border-grape/25 bg-gradient-to-br from-grape/[0.04] via-white to-mint/[0.04] p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-grape text-white text-base shadow-sm">
                  🎲
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-ink">
                    Chế độ: Bốc đề ngẫu nhiên từ 3 bài
                  </h3>
                    <p className="font-mono text-[11px] text-ink-soft">
                    Mỗi bài: 4 trắc nghiệm + 1 đúng/sai
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-mint/15 px-3 py-1 font-mono text-xs font-bold text-mint-deep">
                🛡️ Hạn chế nhìn bài
              </span>
            </div>

            <p className="mt-3 text-xs text-ink-soft leading-relaxed">
              Mỗi lần bắt đầu, hệ thống bốc ngẫu nhiên <strong>4 câu trắc nghiệm và 1 câu đúng/sai từ mỗi bài</strong> (tổng 12 trắc nghiệm + 3 đúng/sai). Câu trắc nghiệm được chia đều 7 điểm; 3 câu đúng/sai tối đa 3 điểm theo số ý đúng. Đề và phương án được xáo trộn; câu hỏi có thể lặp lại ở lượt khác.
            </p>

            <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-ink/5 pt-3 sm:grid-cols-4 font-mono text-[11px]">
              <div className="rounded-xl bg-white/80 p-2 border border-ink/5 text-center">
                <span className="text-grape font-bold">✓ Bốc ngẫu nhiên</span>
                <p className="text-[10px] text-ink-soft">{TX4_MCQ_BANK_SIZE} TN · {TX4_TF_BANK_SIZE} Đ/S</p>
              </div>
              <div className="rounded-xl bg-white/80 p-2 border border-ink/5 text-center">
                <span className="text-grape font-bold">✓ Đảo câu hỏi</span>
                <p className="text-[10px] text-ink-soft">{DE_KIEM_TRA_TX4.soCau} câu hỏi</p>
              </div>
              <div className="rounded-xl bg-white/80 p-2 border border-ink/5 text-center">
                <span className="text-grape font-bold">✓ Đảo đáp án</span>
                <p className="text-[10px] text-ink-soft">A · B · C · D tráo đổi</p>
              </div>
              <div className="rounded-xl bg-white/80 p-2 border border-ink/5 text-center">
                <span className="text-mint-deep font-bold">✓ Google Sheets</span>
                <p className="text-[10px] text-ink-soft">Tự động lưu điểm</p>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-tomato/30 bg-tomato/5 p-4 text-sm text-ink">
            <strong>Quy định chuyển tab:</strong> Khi đang làm bài, nếu chuyển sang tab khác hoặc thu nhỏ trình duyệt, hệ thống sẽ đổi đề và xóa toàn bộ câu trả lời đã chọn. Thời gian vẫn tính trong 16 phút ban đầu, không được cộng thêm. Đề đã hủy không được gửi lên bảng điểm.
          </div>

          {/* Form nhập Họ tên và Lớp của học sinh */}
          <div className="mt-6 rounded-2xl border-2 border-grape/20 bg-grape/[0.03] p-5">
            <h3 className="font-display text-sm font-bold text-ink">
              Thông tin học sinh làm bài thi:
            </h3>
            <p className="mt-0.5 text-xs text-ink-soft">
              Họ tên và lớp sẽ được tự động ghi nhận vào bảng điểm Google Sheets của giáo viên.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="block">
                <span className="font-mono text-xs font-semibold text-ink-soft">
                  Họ và tên học sinh *
                </span>
                <input
                  value={hoTen}
                  onChange={(e) => setHoTen(e.target.value)}
                  placeholder="Ví dụ: Hoàng Minh Châu"
                  className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm font-medium text-ink placeholder:text-ink-soft/40 focus:border-grape focus:outline-none focus:ring-2 focus:ring-grape/20"
                />
              </label>
              <label className="block sm:w-36">
                <span className="font-mono text-xs font-semibold text-ink-soft">
                  Lớp học *
                </span>
                <input
                  value={lop}
                  onChange={(e) => setLop(e.target.value)}
                  placeholder="Ví dụ: 10A1"
                  className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm font-medium uppercase text-ink placeholder:text-ink-soft/40 focus:border-grape focus:outline-none focus:ring-2 focus:ring-grape/20"
                />
              </label>
            </div>

            {!thongTinHopLe && (hoTen !== "" || lop !== "") && (
              <p className="mt-2 font-mono text-xs text-tomato">
                ⚠️ Vui lòng ghi đầy đủ họ và tên (có dấu cách) và tên lớp (ví dụ: 10A1, 10A2)
              </p>
            )}
          </div>

          <div className="mt-6">
            <button
              onClick={batDauLamBai}
              disabled={!thongTinHopLe}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-grape to-bubble py-4 font-display text-base font-bold text-white shadow-lg transition hover:opacity-95 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40 sm:text-lg"
            >
              Bắt đầu làm bài kiểm tra 🚀
            </button>
            {!thongTinHopLe && (
              <p className="mt-2 text-center font-mono text-xs text-ink-soft/70">
                Nhập đầy đủ Họ tên và Lớp để kích hoạt nút bắt đầu
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // GIAI ĐOẠN 2: ĐANG LÀM BÀI THI
  // =========================================================================
  if (giaiDoan === "dang-lam" && de.length > 0) {
    const cau = de[cauHienTai];
    const dapAnHienTai = dapAnDaChon[cauHienTai];
    const canhBaoThoiGian = giayConLai < 5 * 60;
    const hetGioSapDen = giayConLai < 60;

    return (
      <div className="min-h-screen pb-16 pt-4">
        {/* THANH ĐIỀU HƯỚNG CỐ ĐỊNH TRÊN CÙNG */}
        <header className="sticky top-0 z-30 border-b border-ink/10 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-grape/10 font-mono text-xs font-bold text-grape">
                10
              </span>
              <div>
                <p className="font-display text-xs font-bold text-ink sm:text-sm">
                  {hoTen} · {lop}
                </p>
                <p className="font-mono text-[11px] text-ink-soft">
                  Câu {cauHienTai + 1} / {de.length}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-sm font-bold transition ${
                  hetGioSapDen
                    ? "animate-pulse bg-tomato text-white"
                    : canhBaoThoiGian
                    ? "bg-sun/20 text-sun-deep"
                    : "bg-cream text-ink"
                }`}
              >
                <span>⏳</span>
                <span>{dinhDangGio(giayConLai)}</span>
              </div>

              <button
                onClick={() => setHoiXacNhanNop(true)}
                className="rounded-xl bg-gradient-to-r from-mint to-mint-deep px-4 py-1.5 font-display text-xs font-bold text-white shadow-sm transition hover:opacity-90 sm:text-sm"
              >
                Nộp bài
              </button>
            </div>
          </div>

          {/* THANH TIẾN ĐỘ */}
          <div className="mx-auto mt-2 h-1.5 max-w-4xl overflow-hidden rounded-full bg-ink/5">
            <div
              className="h-full bg-gradient-to-r from-grape to-mint transition-all duration-300"
              style={{
                width: `${((de.length - soCauChuaLam) / de.length) * 100}%`,
              }}
            />
          </div>
        </header>

        <main className="mx-auto max-w-4xl px-1.5 pt-3 sm:px-4 sm:pt-6" ref={cauHoiRef}>
          <div role={soLanDoiDe > 0 ? "alert" : "note"} className="mb-5 rounded-2xl border border-tomato/30 bg-tomato/5 p-4 text-sm text-ink">
            {soLanDoiDe > 0 ? (
              <><strong>Đã đổi đề {soLanDoiDe} lần do rời tab làm bài.</strong> Câu trả lời của đề trước đã bị xóa. Hãy làm đề mới trong thời gian còn lại; đồng hồ không bắt đầu lại.</>
            ) : (
              <>Chuyển tab hoặc thu nhỏ trình duyệt sẽ đổi đề và xóa các câu trả lời. Thời gian không được cộng thêm.</>
            )}
          </div>
          {/* HÀNG CÁC Ô ĐIỀU HƯỚNG CÂU HỎI */}
          <div className="mb-6 rounded-2xl border border-ink/10 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-mono text-ink-soft">
                Đã làm:{" "}
                <strong className="text-mint-deep">
                  {de.length - soCauChuaLam}/{de.length}
                </strong>
              </span>
              {soCauChuaLam > 0 && (
                <span className="font-mono text-sun-deep">
                  Còn {soYChuaTraLoi} câu/ý chưa trả lời
                </span>
              )}
            </div>

            <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-15">
              {de.map((_, idx) => {
                const daTraLoi = dapAnDaChon[idx]?.kind === "trac-nghiem"
                  ? dapAnDaChon[idx].selected !== null
                  : dapAnDaChon[idx]?.kind === "dung-sai"
                    ? dapAnDaChon[idx].selected.some((value) => value !== null)
                    : false;
                const dangChon = idx === cauHienTai;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      playClick();
                      setCauHienTai(idx);
                    }}
                    className={`flex h-9 w-full items-center justify-center rounded-xl font-mono text-xs font-bold transition ${
                      dangChon
                        ? "border-2 border-grape bg-grape text-white shadow-md scale-105"
                        : daTraLoi
                        ? "bg-mint/15 text-mint-deep border border-mint/30"
                        : "bg-cream text-ink-soft hover:bg-ink/5 border border-ink/5"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* THẺ CÂU HỎI HIỆN TẠI */}
          <div className="rounded-3xl border border-ink/10 bg-white p-2.5 shadow-card sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-ink/5 pb-2 sm:gap-2 sm:pb-3">
              <span className="rounded-full bg-grape/10 px-2 py-0.5 font-mono text-[11px] font-bold text-grape sm:px-3 sm:py-1 sm:text-xs">
                CÂU {cauHienTai + 1} / {de.length}
              </span>
              <span className="rounded-full bg-cream px-2 py-0.5 font-mono text-[10px] font-medium text-ink-soft sm:px-3 sm:py-1 sm:text-[11px]">
                🏷️ {cau.lessonTag}
              </span>
            </div>

            {cau.kind === "trac-nghiem" ? (
              <>
                <h2 className="mt-2.5 font-display text-[15px] font-bold text-ink leading-snug sm:mt-4 sm:text-xl">
                  {cau.question.q}
                </h2>
                {cau.question.code && cau.question.code !== "?" && (
                  <pre className="mt-3 overflow-x-auto rounded-xl bg-ink/95 p-3.5 font-mono text-sm leading-relaxed text-green-300">
                    {cau.question.code}
                  </pre>
                )}
                <div className="mt-3 space-y-1.5 sm:mt-6 sm:space-y-3">
                  {cau.shuffledOptions.map((opt, optIdx) => {
                    const daChon = dapAnHienTai?.kind === "trac-nghiem" && dapAnHienTai.selected === optIdx;
                    return (
                      <button
                        key={optIdx}
                        onClick={() => chonDapAn(optIdx)}
                        className={`flex w-full items-start gap-2 rounded-xl border-2 p-2 text-left transition sm:gap-3.5 sm:rounded-2xl sm:p-4 ${
                          daChon ? "border-grape bg-grape/5 shadow-sm" : "border-ink/10 bg-white hover:border-ink/25 hover:bg-slate-50/50"
                        }`}
                      >
                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold transition sm:h-8 sm:w-8 sm:rounded-xl sm:text-sm ${
                          daChon ? "bg-grape text-white" : "border border-ink/15 bg-cream text-ink-soft"
                        }`}>
                          {OPTION_LABELS[optIdx]}
                        </span>
                        <span className={`min-w-0 flex-1 break-words text-sm leading-snug sm:pt-1 sm:text-base sm:leading-relaxed ${daChon ? "font-semibold text-ink" : "text-ink"}`}>
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink sm:mt-4 sm:text-base">
                  {cau.question.context}
                </p>
                {cau.question.code && (
                  <pre className="mt-3 overflow-x-auto rounded-xl bg-ink/95 p-3.5 font-mono text-sm leading-relaxed text-green-300">
                    {cau.question.code}
                  </pre>
                )}
                <p className="mt-4 rounded-xl bg-grape/5 p-3 text-xs font-semibold text-grape">
                  Với mỗi ý, chọn Đúng hoặc Sai. Phần này tối đa 1 điểm; điểm từng câu theo số ý đúng.
                </p>
                <div className="mt-3 space-y-3 sm:mt-5">
                  {cau.question.statements.map((statement, statementIndex) => {
                    const selected = dapAnHienTai?.kind === "dung-sai" ? dapAnHienTai.selected[statementIndex] : null;
                    return (
                      <div key={statementIndex} className="rounded-2xl border border-ink/10 bg-white p-3 sm:p-4">
                        <div className="flex items-start gap-2">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cream font-mono text-xs font-bold text-ink-soft">
                            {LABELS_DUNG_SAI[statementIndex]}
                          </span>
                          <p className="flex-1 pt-1 text-sm leading-relaxed text-ink">{statement.text}</p>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2 pl-9">
                          {[true, false].map((value) => (
                            <button
                              key={String(value)}
                              type="button"
                              aria-pressed={selected === value}
                              onClick={() => chonDungSai(statementIndex, value)}
                              className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${selected === value ? "border-grape bg-grape/10 text-grape" : "border-ink/10 bg-slate-50 text-ink-soft hover:border-ink/25"}`}
                            >
                              {value ? "Đúng" : "Sai"}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* NÚT CHUYỂN CÂU */}
            <div className="mt-8 flex items-center justify-between border-t border-ink/5 pt-4">
              <button
                onClick={() => {
                  playClick();
                  setCauHienTai((prev) => Math.max(0, prev - 1));
                }}
                disabled={cauHienTai === 0}
                className="rounded-xl border border-ink/15 bg-white px-4 py-2 font-mono text-xs font-semibold text-ink transition hover:bg-ink/5 disabled:opacity-30"
              >
                ← Câu trước
              </button>

              {cauHienTai < de.length - 1 ? (
                <button
                  onClick={() => {
                    playClick();
                    setCauHienTai((prev) => Math.min(de.length - 1, prev + 1));
                  }}
                  className="rounded-xl bg-grape px-5 py-2 font-mono text-xs font-bold text-white shadow-sm transition hover:bg-grape-deep"
                >
                  Câu tiếp theo →
                </button>
              ) : (
                <button
                  onClick={() => setHoiXacNhanNop(true)}
                  className="rounded-xl bg-gradient-to-r from-mint to-mint-deep px-5 py-2 font-mono text-xs font-bold text-white shadow-sm transition hover:opacity-90"
                >
                  Hoàn thành & Nộp bài ✓
                </button>
              )}
            </div>
          </div>
        </main>

        {/* MODAL XÁC NHẬN NỘP BÀI */}
        {hoiXacNhanNop && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md animate-pop-in rounded-3xl bg-white p-6 shadow-2xl">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sun/15 text-2xl">
                📝
              </div>
              <h3 className="mt-3 text-center font-display text-lg font-bold text-ink">
                Xác nhận nộp bài thi
              </h3>
              <p className="mt-1 text-center text-sm text-ink-soft">
                Học sinh: <strong className="text-ink">{hoTen}</strong> · Lớp{" "}
                <strong className="text-ink">{lop}</strong>
              </p>

              {soYChuaTraLoi > 0 ? (
                <div className="mt-4 rounded-2xl border border-sun/30 bg-sun/10 p-3.5 text-center text-xs text-sun-deep">
                  ⚠️ Còn <strong>{soYChuaTraLoi}</strong> câu/ý chưa trả lời!
                  Em có chắc chắn muốn nộp bài bây giờ không?
                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-mint/30 bg-mint/10 p-3.5 text-center text-xs text-mint-deep">
                  ✨ Em đã trả lời đầy đủ <strong>{de.length} câu</strong> và {TX4_ASSESSMENT_ITEMS} mục chấm điểm!
                </div>
              )}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  onClick={() => setHoiXacNhanNop(false)}
                  className="rounded-xl border border-ink/15 py-2.5 font-display text-sm font-semibold text-ink transition hover:bg-ink/5"
                >
                  Làm tiếp
                </button>
                <button
                  onClick={nopBai}
                  className="rounded-xl bg-gradient-to-r from-mint to-mint-deep py-2.5 font-display text-sm font-bold text-white shadow-md transition hover:opacity-95"
                >
                  Đồng ý nộp bài
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // GIAI ĐOẠN 3: ĐÃ NỘP BÀI — XEM KẾT QUẢ VÀ LƯU GOOGLE SHEET
  // =========================================================================
  const { soCauDung, soTracNghiemDung, soYDungSaiDung, diemTracNghiem, diemDungSai, diem } = ketQua;

  let xepLoai = "Cần cố gắng thêm";
  let xepLoaiMau = "text-tomato";
  let iconDanhGia = "💪";

  if (diem >= 9.0) {
    xepLoai = "Xuất sắc tuyệt đối";
    xepLoaiMau = "text-mint-deep";
    iconDanhGia = "🏆";
  } else if (diem >= 8.0) {
    xepLoai = "Giỏi — Nắm rất vững kiến thức";
    xepLoaiMau = "text-mint-deep";
    iconDanhGia = "⭐";
  } else if (diem >= 6.5) {
    xepLoai = "Khá — Kết quả tốt";
    xepLoaiMau = "text-grape";
    iconDanhGia = "👍";
  } else if (diem >= 5.0) {
    xepLoai = "Đạt yêu cầu";
    xepLoaiMau = "text-sun-deep";
    iconDanhGia = "👌";
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {diem >= 8.0 && <Confetti />}

      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 font-mono text-xs font-medium text-ink-soft shadow-sm transition hover:text-ink"
        >
          ← Về trang chủ
        </Link>
        <button
          onClick={() => {
            playClick();
            setGiaiDoan("gioi-thieu");
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-grape/20 bg-grape/5 px-3.5 py-1.5 font-mono text-xs font-semibold text-grape transition hover:bg-grape/10"
        >
          🔄 Làm lại đề này
        </button>
      </div>

      {/* THẺ BẢNG ĐIỂM TỔNG KẾT */}
      <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white p-6 shadow-card sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-grape/10 text-4xl">
            {iconDanhGia}
          </div>
          <p className="mt-3 font-mono text-xs font-bold uppercase tracking-wider text-ink-soft">
            KẾT QUẢ KIỂM TRA THƯỜNG XUYÊN 4
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink">
            {hoTen} — Lớp {lop}
          </h2>

          <div className="my-5 inline-flex items-baseline gap-1 rounded-3xl bg-cream px-8 py-4 border border-ink/5">
            <span className="font-display text-5xl font-black text-mint-deep sm:text-6xl">
              {lamTronDiem(diem)}
            </span>
            <span className="font-display text-lg font-bold text-ink-soft">/ 10</span>
          </div>

          <p className={`font-display text-base font-bold ${xepLoaiMau}`}>
            Xếp loại: {xepLoai}
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            Đúng <strong>{soCauDung}/{TX4_ASSESSMENT_ITEMS}</strong> câu/ý · Thời gian làm:{" "}
            <strong>{thoiGianHoanThanh}</strong>
          </p>
          <p className="mt-1 text-sm font-semibold text-ink">
            Trắc nghiệm: {soTracNghiemDung}/{TX4_MCQ_COUNT} đúng · {lamTronDiem(diemTracNghiem)}/7 điểm · Đ/S: {soYDungSaiDung}/{TX4_TF_COUNT * 4} ý đúng · {lamTronDiem(diemDungSai)}/{TX4_TF_POINTS} điểm
          </p>
        </div>

        {/* THÀNH PHẦN NỘP BÀI GOOGLE SHEET */}
        <NopBai
          autoSubmit
          baiId={DE_KIEM_TRA_TX4.id}
          tenBai={`${DE_KIEM_TRA_TX4.title} (Bốc ngẫu nhiên)`}
          dang="Thường xuyên"
          diem={diem}
          soCauDung={soCauDung}
          tongSoCau={TX4_ASSESSMENT_ITEMS}
          diemChu={`${lamTronDiem(diem)}/10 điểm`}
        />

        {/* CHI TIẾT ĐÁP ÁN VÀ GIẢI THÍCH TỪNG CÂU */}
        <div className="mt-10 border-t border-ink/10 pt-6">
          <h3 className="font-display text-lg font-bold text-ink">
            Đối chiếu 12 câu trắc nghiệm và 3 câu đúng/sai:
          </h3>
          <p className="text-xs text-ink-soft">
            Mỗi câu trắc nghiệm chia đều 7 điểm; câu đúng/sai áp dụng thang điểm theo số ý đúng.
          </p>

          <div className="mt-5 space-y-5">
            {de.map((q, idx) => {
              const answer = dapAnDaChon[idx];
              const tfCorrectItems = q.kind === "dung-sai" && answer?.kind === "dung-sai"
                ? q.question.statements.reduce((count, statement, itemIndex) =>
                    count + (answer.selected[itemIndex] !== null && answer.selected[itemIndex] === statement.answer ? 1 : 0),
                  0)
                : 0;
              const tfPoints = q.kind === "dung-sai" ? (DIEM_DUNG_SAI[tfCorrectItems] ?? 0) : 0;
              const mcqCorrect = q.kind === "trac-nghiem" && answer?.kind === "trac-nghiem" && answer.selected === q.correctIndex;
              const cardCorrect = q.kind === "trac-nghiem" ? mcqCorrect : tfCorrectItems === 4;
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border p-5 transition ${
                    cardCorrect
                      ? "border-mint/30 bg-mint/[0.03]"
                      : tfPoints > 0
                        ? "border-sun/40 bg-sun/[0.04]"
                        : "border-tomato/30 bg-tomato/[0.03]"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-ink">
                      Câu {idx + 1} · {q.kind === "trac-nghiem" ? "Trắc nghiệm" : "Đúng/Sai"} · {q.lessonTag}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${cardCorrect ? "bg-mint/15 text-mint-deep" : tfPoints > 0 ? "bg-sun/20 text-sun-deep" : "bg-tomato/15 text-tomato-deep"}`}>
                      {q.kind === "trac-nghiem"
                        ? (mcqCorrect ? "✓ Đúng · 7/12 điểm" : "✗ Sai · 0 điểm")
                        : `${tfCorrectItems}/4 ý đúng · ${lamTronDiem(tfPoints)}/1 điểm`}
                    </span>
                  </div>

                  {q.kind === "trac-nghiem" ? (
                    <>
                      <p className="mt-2 font-display text-sm font-semibold text-ink sm:text-base">{q.question.q}</p>
                      {q.question.code && <pre className="mt-3 overflow-x-auto rounded-xl bg-ink/95 p-3 font-mono text-xs leading-relaxed text-green-300">{q.question.code}</pre>}
                      <div className="mt-3 space-y-2">
                        {q.shuffledOptions.map((opt, optIdx) => {
                          const laDapAnDung = optIdx === q.correctIndex;
                          const hocSinhChon = answer?.kind === "trac-nghiem" && answer.selected === optIdx;
                          const kieuVien = laDapAnDung
                            ? "border-mint/50 bg-mint/10 text-mint-deep font-semibold"
                            : hocSinhChon ? "border-tomato/50 bg-tomato/10 text-tomato-deep line-through" : "border-ink/10 bg-white";
                          return (
                            <div key={optIdx} className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-xs sm:text-sm ${kieuVien}`}>
                              <span className="font-mono font-bold">{OPTION_LABELS[optIdx]}.</span>
                              <span className="flex-1">{opt}</span>
                              {laDapAnDung && <span className="font-mono text-xs">(Đáp án đúng)</span>}
                              {hocSinhChon && !laDapAnDung && <span className="font-mono text-xs">(Em chọn)</span>}
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-3 rounded-xl bg-ink/5 p-3 text-xs text-ink-soft leading-relaxed">💡 <strong>Giải thích:</strong> {q.question.explain}</div>
                    </>
                  ) : (
                    <>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink">{q.question.context}</p>
                      {q.question.code && <pre className="mt-3 overflow-x-auto rounded-xl bg-ink/95 p-3 font-mono text-xs leading-relaxed text-green-300">{q.question.code}</pre>}
                      <div className="mt-3 space-y-3">
                        {q.question.statements.map((statement, itemIndex) => {
                          const selected = answer?.kind === "dung-sai" ? answer.selected[itemIndex] : null;
                          const correct = selected !== null && selected === statement.answer;
                          return (
                            <div key={itemIndex} className={`rounded-xl border p-3 text-sm ${correct ? "border-mint/30 bg-mint/5" : "border-tomato/20 bg-tomato/[0.03]"}`}>
                              <p><strong className="mr-2 font-mono">{LABELS_DUNG_SAI[itemIndex]}.</strong>{statement.text}</p>
                              <p className="mt-1 text-xs text-ink-soft">Em chọn: <strong>{selected === null ? "Chưa chọn" : selected ? "Đúng" : "Sai"}</strong> · Đáp án: <strong>{statement.answer ? "Đúng" : "Sai"}</strong></p>
                              <p className="mt-1 text-xs leading-relaxed text-ink-soft">💡 {statement.explain}</p>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => {
              playClick();
              setGiaiDoan("gioi-thieu");
            }}
            className="flex-1 rounded-xl bg-gradient-to-r from-grape to-bubble py-3 font-display text-sm font-bold text-white shadow-md transition hover:opacity-95"
          >
            Làm lại đề kiểm tra 🔄
          </button>
          <Link
            href="/"
            className="flex flex-1 items-center justify-center rounded-xl border border-ink/15 bg-white py-3 font-display text-sm font-bold text-ink transition hover:bg-ink/5"
          >
            Về trang chủ 🏠
          </Link>
        </div>
      </div>
    </div>
  );
}
