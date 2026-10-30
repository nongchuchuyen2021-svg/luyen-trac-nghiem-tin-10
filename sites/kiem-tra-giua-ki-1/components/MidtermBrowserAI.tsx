"use client";
import { timeoutSignal } from "@/lib/timeout-signal";
import MidtermPasswordInput from "./MidtermPasswordInput";
import { useState } from 'react';
import { evaluate, testAIConnection } from '@/lib/midterm-ai-evaluate';
import { aiGradingBaseline } from '@/lib/midterm-ai-result';
import type { Attempt } from '@/lib/midterm-types';

type Detail = Omit<Attempt, 'tokenHash'>;
type Pending = { action: string; roomId: string; attemptId: string; baseline: string; model: string; result: { essays: Awaited<ReturnType<typeof evaluate>> } };
export default function MidtermBrowserAI({ targets, close, saved }: {
  targets: { id: string; name: string }[]; close: () => void; saved: (data: unknown) => void;
}) {
  const [key, setKey] = useState(''), [model, setModel] = useState('gemini-3.5-flash-lite');
  const [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  const [completed, setCompleted] = useState<string[]>([]), [pending, setPending] = useState<Pending | null>(null);
  const [error, setError] = useState('');
  const remaining = targets.filter(a => !completed.includes(a.id));
  async function save(body: Pending) {
    const response = await fetch('/api/giua-ki-1', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: timeoutSignal(60000) });
    const data = await response.json() as { error?: string };
    if (!response.ok) {
      if (response.status === 409 || response.status === 400) setPending(null);
      throw Error(data.error || 'Chưa lưu được kết quả. Thầy thử lưu lại.');
    }
    saved(data); setCompleted(ids => [...ids, body.attemptId]); setPending(null);
  }
  async function grade() {
    setBusy(true); setError('');
    try {
      for (const target of remaining) {
        setMessage('Đang chấm: ' + target.name);
        const response = await fetch('/api/giua-ki-1?action=detail&attemptId=' + encodeURIComponent(target.id), { cache: 'no-store', signal: timeoutSignal(15000) });
        const a: Detail & { error?: string } = await response.json();
        if (!response.ok) throw Error(a.error || 'Không mở được bài.');
        if (a.submittedAt === null || !a.paper) throw Error('Học sinh chưa nộp bài.');
        const results = await evaluate(a, { provider: 'gemini', key: key.trim(), model });
        const body = { action: 'browser-ai-grade', roomId: a.roomId, attemptId: a.id, baseline: aiGradingBaseline(a), model, result: { essays: results } };
        setPending(body); setMessage('Đang lưu: ' + target.name); await save(body);
      }
      setMessage('Đã chấm và lưu đủ ' + targets.length + ' bài. Thầy mở bài để đối chiếu nhận xét.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Chưa chấm được. Thầy kiểm tra mạng và khóa API.'); }
    finally { setBusy(false); }
  }
  return <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4"><section role="dialog" aria-modal="true" aria-labelledby="browser-ai-title" className="my-auto w-full max-w-xl rounded-3xl bg-white p-6 sm:p-8">
    <h2 id="browser-ai-title" className="text-xl font-bold">Chấm AI qua máy thầy</h2>
    <p className="mt-3 text-sm leading-6">Dùng khi Google từ chối vị trí máy chủ website. Trình duyệt gửi câu tự luận và tiêu chí trực tiếp tới Google Gemini từ mạng của thầy. Khóa nhập tại đây chỉ giữ trong hộp thoại; đóng hộp thoại là xóa khỏi phiên chấm.</p>
    <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm leading-6">Sẽ chấm {targets.length} bài, lần lượt từng bài. Điểm mới thay điểm cũ sau khi lưu thành công. Hãy giữ hộp thoại mở đến khi xong. Chức năng này không tự chạy khi học sinh nộp bài.</p>
    <label className="mt-4 block text-sm font-semibold">Khóa Gemini API<MidtermPasswordInput purpose="api-key" id="midterm-browser-gemini-key" name="browser-gemini-key" visibilityLabel="khóa Gemini API" className="mt-input mt-2" autoComplete="off" value={key} disabled={busy} onChange={e => { setKey(e.target.value); setError(''); }} placeholder="Dán khóa từ Google AI Studio" /></label>
    <label className="mt-4 block text-sm font-semibold">Model<select className="mt-input mt-2" value={model} disabled={busy} onChange={e => setModel(e.target.value)}><option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite</option><option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite</option><option value="gemini-3.8-flash">gemini-3.8-flash</option></select></label>
    <p role="status" className="mt-4 text-sm leading-6">Đã lưu {completed.length}/{targets.length} bài. {message}</p>
    {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-900">{error} Nếu trình duyệt vẫn báo lỗi kết nối, kiểm tra mạng, khóa và quyền Gemini từ máy thầy.</p>}
    <div className="mt-5 flex flex-wrap justify-end gap-3">
      <button className="mt-secondary" disabled={busy} onClick={() => { setKey(''); close(); }}>Đóng</button>
      <button className="mt-secondary" disabled={busy || !key.trim() || !!pending} onClick={async () => { setBusy(true); setError(''); try { setMessage(await testAIConnection({ provider: 'gemini', key: key.trim(), model })); } catch (e) { setError(e instanceof Error ? e.message : 'Không kết nối được Gemini.'); } finally { setBusy(false); } }}>Kiểm tra từ máy thầy</button>
      {pending ? <button className="mt-primary" disabled={busy} onClick={async () => { setBusy(true); setError(''); try { await save(pending); setMessage('Đã lưu kết quả. Thầy có thể chấm các bài còn lại.'); } catch (e) { setError(e instanceof Error ? e.message : 'Chưa lưu được.'); } finally { setBusy(false); } }}>Thử lưu lại kết quả</button> : <button className="mt-primary" disabled={busy || !key.trim() || !remaining.length} onClick={() => void grade()}>{busy ? 'Đang xử lí…' : 'Chấm và lưu ' + remaining.length + ' bài'}</button>}
    </div>
  </section></div>;
}
