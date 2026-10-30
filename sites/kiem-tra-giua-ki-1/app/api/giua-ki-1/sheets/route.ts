import { NextRequest, NextResponse } from 'next/server';
import { getChatGPTUser, chatGPTSignInPath } from '@/app/chatgpt-auth';
import { connectorsForRequest } from '@/lib/connectors';
import { ExamError, fail, readSession, transaction } from '@/lib/midterm-server';
import { exportBackup } from '@/lib/midterm-storage';
import { syncSheets, SheetsFailure } from '@/lib/midterm-sheets';
import { SHEETS_URL } from '@/lib/midterm-sheets-config';
import type { MidtermState } from '@/lib/midterm-types';

export const dynamic = 'force-dynamic';
const reconnectHref = chatGPTSignInPath('/giua-ki-1/giao-vien?sheets=1');
const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
function authorize(req: NextRequest, state: MidtermState) {
  const session = readSession(req.cookies.get('midterm_admin')?.value);
  if (session?.role !== 'admin' || (session.sessionVersion ?? 0) !== (state.security?.adminSessionVersion ?? 0)) fail('Thầy cần đăng nhập quản lí.', 401);
}
function error(e: unknown) {
  if (e instanceof ExamError) return json({ status: 'error', message: e.message }, e.status);
  return json({ status: 'error', message: 'Chưa xác nhận được bản sao Google Sheets. Bài trên D1 vẫn giữ nguyên; thầy kiểm tra bảng trước khi thử lại.' }, 503);
}
export async function GET(req: NextRequest) {
  try {
    const backup = await transaction(s => { authorize(req, s); return s.sheetsBackup ?? null; });
    const user = await getChatGPTUser();
    return json({ status: 'ready', sheetUrl: SHEETS_URL, signedIn: !!user, reconnectHref, backup });
  } catch (e) { return error(e); }
}
export async function POST(req: NextRequest) {
  let requestId: string | undefined, acquired = false;
  try {
    if (req.headers.get('origin') !== req.nextUrl.origin) fail('Nguồn thao tác không hợp lệ.', 403);
    const raw = await req.text(); if (raw.length > 2000) fail('Yêu cầu không hợp lệ.', 413);
    let body; try { body = JSON.parse(raw); } catch { fail('Yêu cầu không hợp lệ.'); }
    if (!body || body.action !== 'backup' || typeof body.requestId !== 'string' || !/^[a-f0-9-]{36}$/i.test(body.requestId)) fail('Mã yêu cầu sao lưu không hợp lệ.');
    requestId = body.requestId;
    await transaction(s => { authorize(req, s); });
    const user = await getChatGPTUser();
    if (!user) return json({ status: 'reauthentication_required', message: 'Thầy đăng nhập ChatGPT và cấp quyền Google để sao lưu sang bảng riêng.', reconnectHref }, 401);
    const previous = await transaction(s => {
      authorize(req, s);
      const old = s.sheetsBackup;
      if (old && old.requestId === requestId && (old.status === 'success' || old.status === 'empty')) return old;
      if (old && old.requestId === requestId && old.status === 'failed') fail('Lượt sao lưu này đã dừng. Thầy kiểm tra bảng rồi bấm sao lưu mới, hệ thống không tự gửi lại.', 409);
      if (old?.status === 'running' && Date.now() - old.startedAt < 180000) fail('Một lượt sao lưu đang chạy. Thầy đợi hoàn tất rồi kiểm tra lại.', 409);
      s.sheetsBackup = { requestId: requestId!, startedAt: Date.now(), status: 'running', lastSuccessAt: old?.lastSuccessAt ?? null, count: old?.count ?? 0, message: 'Đang sao lưu sang Google Sheets.' };
      return null;
    });
    if (previous) return json({ status: previous.status, backup: previous, sheetUrl: SHEETS_URL, message: previous.message });
    acquired = true;
    const snapshot = await exportBackup();
    const result = await syncSheets([...snapshot.attempts, ...snapshot.archivedAttempts], connectorsForRequest());
    const message = result.empty ? 'Chưa có bài đã nộp để sao lưu. Bảng Google Sheets đã được tạo sẵn.' : `Đã xác nhận sao lưu ${result.count} bài sang Google Sheets, gồm đầy đủ tự luận.`;
    const backup = await transaction(s => {
      const current = s.sheetsBackup;
      if (!current || current.requestId !== requestId) fail('Lượt sao lưu đã thay đổi. Thầy kiểm tra bảng trước khi thử lại.', 409);
      s.sheetsBackup = { ...current, status: result.empty ? 'empty' : 'success', lastSuccessAt: result.empty ? current.lastSuccessAt : Date.now(), count: result.count, message };
      return s.sheetsBackup;
    });
    return json({ status: result.empty ? 'empty' : 'success', message, backup, sheetUrl: SHEETS_URL });
  } catch (e) {
    if (acquired) {
      try { await transaction(s => { const current = s.sheetsBackup; if (current && current.requestId === requestId) s.sheetsBackup = { ...current, status: 'failed', message: 'Lượt sao lưu chưa được xác nhận đầy đủ. Kiểm tra Google Sheets trước khi bấm lại.' }; }); } catch { /* Primary records remain independent of Google. */ }
    }
    if (e instanceof SheetsFailure) return json({ ...e.outcome, ...(e.outcome.status === 'reauthentication_required' ? { reconnectHref } : {}), sheetUrl: SHEETS_URL });
    return error(e);
  }
}
