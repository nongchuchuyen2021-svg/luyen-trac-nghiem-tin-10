"use client";
import { timeoutSignal } from "@/lib/timeout-signal";
import { useCallback, useEffect, useState } from 'react';
import { SHEETS_URL } from '@/lib/midterm-sheets-config';
import type { SheetsBackupStatus } from '@/lib/midterm-types';

type Info = { status: string; message?: string; signedIn?: boolean; reconnectHref?: string; backup?: SheetsBackupStatus | null; retryAfterMs?: number };
const endpoint = '/api/giua-ki-1/sheets';
export default function MidtermSheetsBackup() {
  const [info, setInfo] = useState<Info | null>(null), [message, setMessage] = useState(''), [busy, setBusy] = useState(false), [retryAt, setRetryAt] = useState(0);
  const refresh = useCallback(async () => {
    try { const r = await fetch(endpoint, { cache: 'no-store', signal: timeoutSignal(12000) }); const next = await r.json() as Info; if (!r.ok) throw Error(next.message); setInfo(next); }
    catch { setMessage('Chưa lấy được trạng thái sao lưu Google. Bài trên D1 vẫn được lưu bình thường.'); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  async function backup() {
    if (busy) return;
    if (Date.now() < retryAt) { setMessage('Google yêu cầu chờ trước khi thử lại. Thầy kiểm tra bảng và chờ ít phút.'); return; }
    setBusy(true); setMessage('Đang sao lưu bài đã nộp và các ca đã lưu trữ…');
    try {
      const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'backup', requestId: crypto.randomUUID() }), signal: timeoutSignal(120000) });
      const result = await r.json() as Info;
      if (result.retryAfterMs) setRetryAt(Date.now() + result.retryAfterMs);
      setInfo(old => ({ ...old, ...result }));
      if (result.status !== 'success' && result.status !== 'empty') { setMessage(result.message || 'Chưa xác nhận sao lưu. Thầy mở Google Sheets kiểm tra trước khi thử lại.'); return; }
      setMessage(result.message || 'Đã xác nhận sao lưu.'); await refresh();
    } catch { setMessage('Chưa nhận được xác nhận. Lượt sao lưu có thể vẫn đang chạy; thầy bấm Kiểm tra trạng thái hoặc mở bảng trước khi thử lại.'); }
    finally { setBusy(false); }
  }
  const running=info?.backup?.status==='running'&&Date.now()-info.backup.startedAt<180000;
  const reconnect = info?.status === 'reauthentication_required' || info?.signedIn === false;
  return <div className="mt-5 rounded-xl border border-emerald-300 bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div><h3 className="font-bold">Bản sao Google Sheets riêng</h3><p className="mt-2 max-w-3xl text-sm leading-6">Sao lưu theo nút bấm, gồm điểm, toàn bộ tự luận và đề. Cùng mã bài được cập nhật; ca cũ trong bảng vẫn được giữ. Học sinh nộp bài không cần kết nối Google.</p><p className="mt-2 text-xs text-slate-600">{info?.backup?.lastSuccessAt ? `Lần xác nhận gần nhất: ${new Date(info.backup.lastSuccessAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })} · ${info.backup.count} bài` : 'Chưa có lần sao lưu dữ liệu bài thi được xác nhận.'}</p>{running && <p className="mt-2 text-sm text-amber-800">Một lượt sao lưu đang chạy. Thầy kiểm tra trạng thái trước khi gửi thêm.</p>}</div><a className="mt-secondary" href={SHEETS_URL} target="_blank" rel="noopener noreferrer">Mở bảng Google Sheets ↗</a></div>{info?.backup?.status==='failed'&&<p role="alert" className="mt-3 text-sm text-amber-800">{info.backup.message}</p>}<div className="mt-4 flex flex-wrap gap-3">{reconnect && info?.reconnectHref ? <a className="mt-primary" href={info.reconnectHref} target="_top">Đăng nhập &amp; Kết nối Google</a> : <button className="mt-primary" disabled={busy || !info || running} onClick={() => void backup()}>{busy ? 'Đang sao lưu…' : 'Sao lưu sang Google Sheets'}</button>}<button className="mt-secondary" disabled={busy} onClick={() => void refresh()}>Kiểm tra trạng thái</button></div>{message && <p role="status" className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm">{message}</p>}<p className="mt-3 text-xs text-slate-500">Sau khi chấm hoặc sửa điểm trên web, thầy bấm sao lưu lại. D1 là nơi lưu chính; lỗi Google không ngăn nộp bài.</p></div>;
}
