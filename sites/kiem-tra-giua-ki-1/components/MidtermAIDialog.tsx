"use client";
import { timeoutSignal } from "@/lib/timeout-signal";
import MidtermPasswordInput from "./MidtermPasswordInput";
import { useState } from 'react';
import type { AIConfigInfo } from '@/lib/midterm-types';

export default function MidtermAIDialog({
  currentConfig,
  aiConfigured,
  aiProviderName,
  close,
  onSaved,
}: {
  currentConfig: AIConfigInfo | null;
  aiConfigured: boolean;
  aiProviderName?: string | null;
  close: () => void;
  onSaved: (nextDashboard: unknown) => void;
}) {
  const [provider, setProvider] = useState<'gemini' | 'openai'>(currentConfig?.provider || (aiProviderName === 'openai' ? 'openai' : 'gemini'));
  const [model, setModel] = useState<string>(currentConfig?.model && !/^gemini-(1\.5|2\.0)/.test(currentConfig.model) ? currentConfig.model : (provider === 'openai' ? 'gpt-4.1-mini' : 'gemini-3.5-flash-lite'));
  const [apiKey, setApiKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState('');

  async function testConnection(useStoredKey = false) {
    if (useStoredKey) { setApiKey(''); }
    setTesting(true);
    setMessage('');
    setSuccess('');
    try {
      const res = await fetch('/api/giua-ki-1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test-ai-config', provider, model, apiKey: useStoredKey ? '' : apiKey }),
        signal: timeoutSignal(25000),
      });
      const data = await res.json() as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Kiểm tra kết nối thất bại.');
      setSuccess(data.message || '✓ Kết nối API thành công!');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Lỗi kết nối API. Thầy kiểm tra lại khóa.');
    } finally {
      setTesting(false);
    }
  }

  async function saveConfig() {
    if (!apiKey.trim() && !currentConfig) {
      setMessage('Thầy cần dán khóa API trước khi lưu.');
      return;
    }
    setBusy(true);
    setMessage('');
    setSuccess('');
    try {
      const res = await fetch('/api/giua-ki-1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save-ai-config',
          provider,
          model,
          apiKey: apiKey.trim() || undefined,
        }),
        signal: timeoutSignal(15000),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Lưu cấu hình AI thất bại.');
      onSaved(data);
      setSuccess('✓ Đã lưu cấu hình AI thành công vào hệ thống!');
      setApiKey('');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Chưa lưu được cấu hình. Thầy thử lại.');
    } finally {
      setBusy(false);
    }
  }

  async function removeConfig() {
    if (!confirm('Thầy có chắc muốn xóa cấu hình khóa AI đã lưu không?')) return;
    setBusy(true);
    setMessage('');
    setSuccess('');
    try {
      const res = await fetch('/api/giua-ki-1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save-ai-config', apiKey: '' }),
        signal: timeoutSignal(15000),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Xóa cấu hình thất bại.');
      onSaved(data);
      setSuccess('Đã xóa khóa AI lưu trực tiếp.');
      setApiKey('');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Chưa xóa được cấu hình.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="ai-dialog-title" className="my-auto w-full max-w-xl rounded-3xl bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-xl">🤖</span>
            <div>
              <h2 id="ai-dialog-title" className="text-2xl font-bold">Cấu hình AI chấm tự luận</h2>
              <p className="text-xs text-slate-500">Tin học 10 · Chấm theo gợi ý và tiêu chí của bài học</p>
            </div>
          </div>
          <button className="mt-secondary" disabled={busy || testing} onClick={close}>Đóng</button>
        </div>

        <div className="mt-5 space-y-4 text-sm">
          <p className="rounded-xl bg-indigo-50 p-4 leading-6 text-indigo-950">Nếu Google báo vị trí máy chủ không được hỗ trợ, vào “3. Chấm bài &amp; điểm” rồi chọn “Chấm AI qua máy thầy”. Thầy nhập khóa cho phiên chấm trên trình duyệt.</p>
          <div className={`rounded-2xl p-4 ${aiConfigured ? 'bg-emerald-50 text-emerald-950 border border-emerald-200' : 'bg-amber-50 text-amber-950 border border-amber-200'}`}>
            <p className="font-semibold">
              {aiConfigured ? '● Đã lưu cấu hình · cần kiểm tra kết nối' : '○ Chưa kích hoạt AI: Thầy dán khóa API vào bên dưới'}
            </p>
            {currentConfig ? (
              <p className="mt-1 text-xs leading-5">
                Đang lưu khóa trực tiếp: <strong className="font-mono">{currentConfig.maskedKey}</strong> ({currentConfig.provider.toUpperCase()} · model {currentConfig.model}). Cập nhật lúc {new Date(currentConfig.updatedAt).toLocaleString('vi-VN')}.
              </p>
            ) : aiConfigured ? (
              <p className="mt-1 text-xs leading-5">
                Đang nhận khóa từ biến môi trường máy chủ ({aiProviderName?.toUpperCase()}). Thầy có thể dán khóa bên dưới để ghi đè tiện lợi ngay trên web.
              </p>
            ) : (
              <p className="mt-1 text-xs leading-5">
                Dán khóa Google Gemini API (miễn phí) hoặc OpenAI để máy chủ tự động chấm 2 câu tự luận khi học sinh nộp bài.
              </p>
            )}
          </div>

          <div>
            <label className="block font-semibold text-slate-800">1. Chọn nhà cung cấp AI</label>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                className={`rounded-2xl border p-3 text-left transition-all ${provider === 'gemini' ? 'border-indigo-600 bg-indigo-50 font-bold text-indigo-900 ring-2 ring-indigo-200' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
                onClick={() => {
                  setProvider('gemini');
                  setModel('gemini-3.5-flash-lite');
                  setMessage('');
                  setSuccess('');
                }}
              >
                <div className="flex items-center justify-between">
                  <span>Google Gemini</span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">Có hạn mức miễn phí</span>
                </div>
                <p className="mt-1 text-xs font-normal text-slate-500">Có hạn mức miễn phí tùy model và tài khoản</p>
              </button>

              <button
                type="button"
                className={`rounded-2xl border p-3 text-left transition-all ${provider === 'openai' ? 'border-indigo-600 bg-indigo-50 font-bold text-indigo-900 ring-2 ring-indigo-200' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
                onClick={() => {
                  setProvider('openai');
                  setModel('gpt-4.1-mini');
                  setMessage('');
                  setSuccess('');
                }}
              >
                <div>OpenAI</div>
                <p className="mt-1 text-xs font-normal text-slate-500">gpt-4o-mini / gpt-4.1-mini</p>
              </button>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-800">2. Mô hình AI (Model)</label>
            <select
              className="mt-input mt-2"
              value={model}
              disabled={busy || testing}
              onChange={e => { setModel(e.target.value); setMessage(''); setSuccess(''); }}
            >
              {provider === 'gemini' ? (
                <>
                  <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Khuyên dùng - cực nhanh, tối ưu chấm bài)</option>
                  <option value="gemini-3.8-flash">gemini-3.8-flash (Mô hình thông minh cao cấp)</option>
                  <option value="gemini-2.5-flash">gemini-2.5-flash (Ổn định, phổ biến)</option>
                </>
              ) : (
                <>
                  <option value="gpt-4.1-mini">gpt-4.1-mini (Mặc định)</option>
                  <option value="gpt-4o-mini">gpt-4o-mini</option>
                </>
              )}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block font-semibold text-slate-800">3. Dán khóa API Key của Thầy vào đây</label>
              {provider === 'gemini' && (
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-indigo-700 underline"
                >
                  Lấy khóa Gemini miễn phí ↗
                </a>
              )}
            </div>
            <MidtermPasswordInput
              purpose="api-key" id="midterm-provider-api-key" name="provider-api-key"
              visibilityLabel="khóa API"
              className="mt-input mt-2 font-mono"
              autoComplete="off"
              placeholder={currentConfig ? 'Để trống nếu muốn giữ khóa hiện tại' : provider === 'gemini' ? 'Ví dụ: AQ.Ab... hoặc AIzaSy...' : 'sk-...'}
              value={apiKey}
              disabled={busy || testing}
              onChange={e => {
                setApiKey(e.target.value);
                setMessage('');
                setSuccess('');
              }}
            />
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              {currentConfig && <span className="text-emerald-700 font-medium">Đang có khóa lưu trong hệ thống</span>}
            </div>
            {currentConfig?.provider === provider && <button type="button" className="mt-secondary mt-3" disabled={busy || testing} onClick={() => void testConnection(true)}>Dùng và kiểm tra khóa đã lưu</button>}
          </div>

          {message && (
            <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-950">
              <strong>Lỗi:</strong> {message}
            </div>
          )}

          {success && (
            <div role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm leading-6 text-emerald-950">
              {success}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="mt-secondary"
                disabled={busy || testing || (!apiKey.trim() && !currentConfig && !aiConfigured)}
                onClick={() => void testConnection()}
              >
                {testing ? 'Đang kết nối thử…' : '⚡ Kiểm tra kết nối'}
              </button>
              {currentConfig && (
                <button
                  type="button"
                  className="rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  disabled={busy || testing}
                  onClick={removeConfig}
                >
                  Xóa khóa
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                className="mt-secondary"
                disabled={busy || testing}
                onClick={close}
              >
                Đóng
              </button>
              <button
                type="button"
                className="mt-primary"
                disabled={busy || testing || (!apiKey.trim() && !currentConfig)}
                onClick={saveConfig}
              >
                {busy ? 'Đang lưu…' : 'Lưu cấu hình AI'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
