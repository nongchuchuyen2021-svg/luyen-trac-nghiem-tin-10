import crypto from 'node:crypto';
import { fail } from './midterm-server';
import { scoreObjective } from './midterm-scoring';
import { DRIVE_CONNECTOR, SHEETS_HEADERS, SHEETS_ID, SHEETS_TAB } from './midterm-sheets-config';
import type { Attempt } from './midterm-types';
import type { ConnectorResult, Json } from './connector-contract.mjs';

type Record = Omit<Attempt, 'tokenHash'> & { archivedAt?: number };
type Client = { invoke(id: string, action: string, args: { [key: string]: Json }): Promise<ConnectorResult> };
type Cell = { userEnteredValue?: { stringValue?: string; numberValue?: number; formulaValue?: string } };
type NativeData = { spreadsheetId?: string; sheets?: { properties?: { sheetId?: number; title?: string; gridProperties?: { rowCount?: number } }; data?: { startRow?: number; startColumn?: number; rowData?: { values?: Cell[] }[] }[] }[]; replies?: unknown[] };
export class SheetsFailure extends Error {
  constructor(public outcome: Exclude<ConnectorResult, { status: 'success' }>) { super(outcome.message); }
}
function providerData(result: ConnectorResult): NativeData {
  if (result.status !== 'success') throw new SheetsFailure(result);
  if (result.result.structuredContent && typeof result.result.structuredContent === 'object') return result.result.structuredContent as NativeData;
  for (const block of result.result.content) if (block.type === 'text' && typeof block.text === 'string') {
    try { const parsed = JSON.parse(block.text); if (parsed && typeof parsed === 'object') return parsed; } catch { /* Not a JSON data block. */ }
  }
  return fail('Google chưa trả về dữ liệu xác nhận. Thầy kiểm tra bảng trước khi thử lại.', 502);
}
const serialDate = (value: number | null | undefined) => value == null ? null : (value + 7 * 3600000) / 86400000 + 25569;
function sheetCell(value: string | number | null, i: number): { [key: string]: Json } {
  const format: { [key: string]: Json } = [4, 7, 21, 22].includes(i) ? { type: 'DATE_TIME', pattern: 'dd/mm/yyyy hh:mm:ss' } : typeof value === 'number' ? { type: 'NUMBER', pattern: i >= 8 && i <= 13 ? '0.00' : '0' } : { type: 'TEXT' };
  const cell: { [key: string]: Json } = { userEnteredFormat: { numberFormat: format } };
  if (value !== null) cell.userEnteredValue = typeof value === 'number' ? { numberValue: value } : { stringValue: value };
  return cell;
}

export function sheetRows(records: Record[], syncedAt: number) {
  return records.filter(a => a.submittedAt !== null && a.paper).map(a => {
    const points = scoreObjective(a.paper!, a.answers), graded = a.essayScores.every(v => v !== null);
    const values: (string | number | null)[] = [a.id, a.roomId, a.studentId, a.name, serialDate(a.submittedAt), (a.archivedAt ? 'Ca đã lưu trữ · ' : '') + (graded ? 'Đã đủ điểm' : 'Chờ chấm tự luận'), a.revision, serialDate(a.savedAt), points.mc, points.tf, a.objectiveScore, ...a.essayScores, graded && a.objectiveScore !== null ? Math.round((a.objectiveScore + a.essayScores.reduce<number>((n, v) => n + (v ?? 0), 0)) * 100) / 100 : null, a.feedback, a.paper!.essays[0].q, a.answers.essays[0], a.paper!.essays[1].q, a.answers.essays[1], JSON.stringify(a.paper), JSON.stringify(a.answers), null, serialDate(a.archivedAt)];
    if (values.some(v => typeof v === 'string' && v.length > 45000)) fail('Một ô bài làm quá dài cho Google Sheets. Thầy tải bản sao JSON để giữ đầy đủ dữ liệu.', 413);
    const fingerprint = crypto.createHash('sha256').update(JSON.stringify(values)).digest('hex');
    values[21] = serialDate(syncedAt); values.push(fingerprint);
    return { id: a.id, fingerprint, values };
  });
}

export async function syncSheets(records: Record[], client: Client, syncedAt = Date.now()) {
  const rows = sheetRows(records, syncedAt);
  if (!rows.length) return { count: 0, updated: 0, empty: true };
  const metadata = providerData(await client.invoke(DRIVE_CONNECTOR, 'get_spreadsheet_metadata', { spreadsheet_id: SHEETS_ID }));
  const sheet = metadata.sheets?.find(s => s.properties?.title === SHEETS_TAB)?.properties;
  if (metadata.spreadsheetId !== SHEETS_ID || typeof sheet?.sheetId !== 'number' || !sheet.gridProperties?.rowCount) fail('Bảng Google Sheets không đúng cấu trúc sao lưu. Thầy kiểm tra tab Ket_qua.', 409);
  const capacity = Math.min(sheet.gridProperties.rowCount, 5001);
  const data = providerData(await client.invoke(DRIVE_CONNECTOR, 'get_spreadsheet_cells', { spreadsheet_id: SHEETS_ID, ranges: [`'${SHEETS_TAB}'!A1:X1`, `'${SHEETS_TAB}'!A2:A${capacity}`, `'${SHEETS_TAB}'!X2:X${capacity}`], cell_fields: 'userEnteredValue' }));
  if (data.spreadsheetId !== SHEETS_ID) fail('Google trả về sai bảng sao lưu.', 502);
  const cells = new Map<string, Cell>();
  for (const grid of data.sheets?.filter(s => s.properties?.sheetId === sheet.sheetId).flatMap(s => s.data ?? []) ?? []) {
    grid.rowData?.forEach((row, i) => row.values?.forEach((cell, j) => cells.set(`${(grid.startRow ?? 0) + i}:${(grid.startColumn ?? 0) + j}`, cell)));
  }
  SHEETS_HEADERS.forEach((header, i) => { if (cells.get(`0:${i}`)?.userEnteredValue?.stringValue !== header) fail('Tiêu đề Google Sheets đã đổi. Thầy giữ nguyên các cột sao lưu trước khi đồng bộ.', 409); });
  const existing = new Map<string, { row: number; fingerprint: string }>(); let lastRow = 0;
  for (let row = 1; row < capacity; row++) {
    const value = cells.get(`${row}:0`)?.userEnteredValue;
    if (value?.formulaValue) fail('Cột Mã bài không được chứa công thức. Thầy kiểm tra bảng trước khi sao lưu.', 409);
    const id = value?.stringValue;
    if (!id) continue;
    if (existing.has(id)) fail('Google Sheets có mã bài bị trùng. Thầy kiểm tra cột Mã bài trước khi đồng bộ.', 409);
    existing.set(id, { row, fingerprint: cells.get(`${row}:23`)?.userEnteredValue?.stringValue ?? '' }); lastRow = row;
  }
  const requests: { [key: string]: Json }[] = [];
  for (const record of rows) {
    const old = existing.get(record.id);
    if (old?.fingerprint === record.fingerprint) continue;
    const row = old?.row ?? ++lastRow;
    if (row >= capacity) fail('Bảng sao lưu đã đầy. Thầy tải bản sao JSON và tăng số dòng trong tab Ket_qua.', 409);
    requests.push({ updateCells: { range: { sheetId: sheet.sheetId, startRowIndex: row, endRowIndex: row + 1, startColumnIndex: 0, endColumnIndex: 24 }, rows: [{ values: record.values.map(sheetCell) }], fields: 'userEnteredValue,userEnteredFormat.numberFormat' } });
  }
  // Fixed row upserts plus a fresh read on every explicit retry prevent duplicate
  // rows even when Google completed a write whose response was lost. Never retry
  // an unconfirmed connector invocation automatically.
  let batch: { [key: string]: Json }[] = [], bytes = 0;
  async function write() {
    if (!batch.length) return;
    const result = providerData(await client.invoke(DRIVE_CONNECTOR, 'batch_update_spreadsheet', { spreadsheet_id: SHEETS_ID, requests: batch }));
    if (result.spreadsheetId !== SHEETS_ID || result.replies?.length !== batch.length) fail('Google chưa xác nhận đủ bản ghi. Thầy kiểm tra bảng và bấm sao lưu lại nếu cần.', 502);
    batch = []; bytes = 0;
  }
  for (const request of requests) {
    const size = new TextEncoder().encode(JSON.stringify(request)).length;
    if (batch.length >= 20 || bytes + size > 700000) await write();
    batch.push(request); bytes += size;
  }
  await write();
  return { count: rows.length, updated: requests.length, empty: false };
}
