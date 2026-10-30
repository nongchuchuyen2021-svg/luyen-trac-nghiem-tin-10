import { env } from "cloudflare:workers";
import { authenticateStudent, attemptDeadline, fail, findRoom, initialState, settle, studentView } from "./midterm-server";
import type { MidtermState } from "./midterm-types";
import { aiEligible, scheduleAI } from './midterm-ai';

// D1 batches are atomic. A revision/token compare-and-swap prevents lost writes
// between independent Workers; each attempt is a separate bounded document.
export async function transaction<T>(work: (state: MidtermState) => T | Promise<T>, runAI = true, maxAttempts = 12): Promise<T> {
  if (!env.DB) fail("Chưa kết nối được cơ sở dữ liệu phòng thi.", 503);
  const db = env.DB!.withSession("first-primary");
  await db.prepare("INSERT OR IGNORE INTO exam_meta (id, revision, token, audit) VALUES ('main', 0, '', '[]')").run();
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const loaded = await db.batch([
      db.prepare("SELECT revision, audit FROM exam_meta WHERE id = 'main'"),
      db.prepare("SELECT key, payload FROM exam_documents WHERE key NOT LIKE 'archive:%'"),
    ]);
    const meta = loaded[0].results[0] as { revision: number; audit: string };
    const docs = new Map((loaded[1].results as { key: string; payload: string }[]).map(d => [d.key, d.payload]));
    const state = initialState();
    state.rooms = state.rooms.map(r => docs.has("room:" + r.id) ? JSON.parse(docs.get("room:" + r.id)!) : r);
    state.attempts = [...docs].filter(([key]) => key.startsWith("attempt:")).map(([, value]) => JSON.parse(value));
    state.presence = Object.fromEntries([...docs].filter(([key]) => key.startsWith('presence:')).map(([key, value]) => [key.slice(9), Number(value)]));
    state.audit = JSON.parse(meta.audit);
    state.security = docs.has('security:admin') ? JSON.parse(docs.get('security:admin')!) : undefined;
    state.sheetsBackup = docs.has('backup:google-sheets') ? JSON.parse(docs.get('backup:google-sheets')!) : undefined;
    state.aiConfig = docs.has('config:ai') ? JSON.parse(docs.get('config:ai')!) : undefined;
    settle(state);
    const priorAttempts = new Map(state.attempts.map(a => ['attempt:' + a.id, JSON.stringify(a)]));
    const result = await work(state);
    state.audit = state.audit.slice(-2000);
    const changed = [...state.rooms.map(r => ({ key: "room:" + r.id, payload: JSON.stringify(r) })), ...state.attempts.map(a => ({ key: "attempt:" + a.id, payload: JSON.stringify(a) })), ...(state.security?[{key:'security:admin',payload:JSON.stringify(state.security)}]:[]), ...(state.sheetsBackup?[{key:'backup:google-sheets',payload:JSON.stringify(state.sheetsBackup)}]:[]), ...(state.aiConfig?[{key:'config:ai',payload:JSON.stringify(state.aiConfig)}]:[])].filter(d => docs.get(d.key) !== d.payload);
    const attemptKeys = new Set(state.attempts.map(a => 'attempt:' + a.id));
    const removed = [...docs.keys()].filter(key => (key.startsWith('attempt:') && !attemptKeys.has(key)) || (key === 'config:ai' && !state.aiConfig));
    const audit = JSON.stringify(state.audit);
    const archives = state.archiveWrites ?? [];
    const finish = () => { if (runAI) scheduleAI(state.attempts.filter(a => aiEligible(a)).map(a => a.id), state); return result; };
    if (!changed.length && !removed.length && !archives.length && audit === meta.audit) return finish();
    const token = crypto.randomUUID();
    const batch = [db.prepare("UPDATE exam_meta SET revision = revision + 1, token = ?, audit = ? WHERE id = 'main' AND revision = ?").bind(token, audit, meta.revision), ...changed.map(d => db.prepare("INSERT INTO exam_documents (key, payload) SELECT ?, ? WHERE EXISTS (SELECT 1 FROM exam_meta WHERE id = 'main' AND token = ?) ON CONFLICT(key) DO UPDATE SET payload = excluded.payload").bind(d.key, d.payload, token))];
    batch.push(...archives.map(d => db.prepare("INSERT INTO exam_documents (key, payload) SELECT ?, ? WHERE EXISTS (SELECT 1 FROM exam_meta WHERE id = 'main' AND token = ?) ON CONFLICT(key) DO NOTHING").bind(d.key, d.payload, token)));
    // Preserve each complete attempt before resetting a room. The archive and
    // deletion share the same atomic, revision-guarded batch: either both commit
    // or neither does. Old archives are never loaded into active exam state.
    batch.push(...removed.filter(key => key.startsWith('attempt:')).map(key => {
      const { tokenHash: _token, ...record } = JSON.parse(priorAttempts.get(key)!);
      return db.prepare("INSERT INTO exam_documents (key, payload) SELECT ?, ? WHERE EXISTS (SELECT 1 FROM exam_meta WHERE id = 'main' AND token = ?) ON CONFLICT(key) DO NOTHING")
        .bind('archive:' + key, JSON.stringify({ archivedAt: Date.now(), ...record }), token);
    }));
    batch.push(...removed.map(key => db.prepare("DELETE FROM exam_documents WHERE key = ? AND EXISTS (SELECT 1 FROM exam_meta WHERE id = 'main' AND token = ?)").bind(key, token)));
    batch.push(...removed.filter(key => key.startsWith('attempt:')).map(key => db.prepare("DELETE FROM exam_documents WHERE key = ? AND EXISTS (SELECT 1 FROM exam_meta WHERE id = 'main' AND token = ?)").bind('presence:' + key.slice(8), token)));
    const written = await db.batch(batch);
    if (written[0].meta.changes === 1) return finish();
    // Jitter prevents a whole class from retrying in lockstep after a collision.
    await new Promise(resolve => setTimeout(resolve, 10 + Math.floor(Math.random() * Math.min(500, 25 * 2 ** attempt))));
  }
  return fail("Có nhiều bài đang được lưu. Giữ trang, hệ thống sẽ thử gửi lại.", 503);
}

// Status polls read only one attempt, its room and a tiny presence record.
// Presence never changes the exam revision or competes with start/save retries.
export async function readStudentStatus(session: Record<string, unknown>) {
  if (!env.DB) fail('Chưa kết nối được cơ sở dữ liệu phòng thi.', 503);
  if (typeof session.id !== 'string') fail('Em cần vào lại phòng kiểm tra.', 401);
  const db = env.DB!.withSession('first-primary');
  const key = 'attempt:' + session.id, presenceKey = 'presence:' + session.id;
  const [loaded] = await db.batch([db.prepare(
    "SELECT key, payload FROM exam_documents WHERE key IN (?, ?, (SELECT 'room:' || json_extract(payload, '$.roomId') FROM exam_documents WHERE key = ?))"
  ).bind(key, presenceKey, key)]);
  const docs = new Map((loaded.results as { key: string; payload: string }[]).map(d => [d.key, d.payload]));
  const state = initialState();
  state.attempts = docs.has(key) ? [JSON.parse(docs.get(key)!)] : [];
  const a = authenticateStudent(state, session);
  const roomKey = 'room:' + a.roomId;
  state.rooms = docs.has(roomKey) ? [JSON.parse(docs.get(roomKey)!)] : [];
  const room = findRoom(state, a.roomId), deadline = attemptDeadline(room, a), now = Date.now();
  // Expiry retains the full atomic transaction to settle every affected paper.
  if (room.status === 'running' && ((room.endsAt !== null && now >= room.endsAt) ||
      (a.submittedAt === null && deadline !== null && now >= deadline))) {
    return transaction(s => studentView(s, authenticateStudent(s, session)));
  }
  if (now - Math.max(a.lastSeen, Number(docs.get(presenceKey) ?? 0)) >= 10000) {
    await db.batch([db.prepare(
      "INSERT INTO exam_documents (key, payload) SELECT ?, ? WHERE EXISTS (SELECT 1 FROM exam_documents WHERE key = ? AND json_extract(payload, '$.tokenHash') = ?) ON CONFLICT(key) DO UPDATE SET payload = excluded.payload WHERE CAST(exam_documents.payload AS INTEGER) < CAST(excluded.payload AS INTEGER) - 10000"
    ).bind(presenceKey, String(now), key, a.tokenHash)]);
  }
  return studentView(state, a);
}

// One consistent read includes current and archived papers, answers and grades.
// Password hashes, room codes and session tokens must never enter downloads.
export async function exportBackup() {
  if (!env.DB) fail("Chưa kết nối được cơ sở dữ liệu phòng thi.", 503);
  const db = env.DB!.withSession("first-primary");
  const [documents, metadata] = await db.batch([
    db.prepare("SELECT key, payload FROM exam_documents WHERE key != 'security:admin' AND key != 'config:ai'"),
    db.prepare("SELECT revision, audit FROM exam_meta WHERE id = 'main'"),
  ]);
  const rooms = [], attempts = [], archivedAttempts = [], paperHistory = [];
  for (const doc of documents.results as { key: string; payload: string }[]) {
    const { tokenHash: _token, codeHash: _code, ...record } = JSON.parse(doc.payload);
    if (doc.key.startsWith('room:')) rooms.push(record);
    else if (doc.key.startsWith('attempt:')) attempts.push(record);
    else if (doc.key.startsWith('archive:attempt:')) archivedAttempts.push(record);
    else if (doc.key.startsWith('archive:paper:')) paperHistory.push(record);
  }
  const meta = metadata.results[0] as { revision: number; audit: string } | undefined;
  return { format: 'tin10-midterm-backup', version: 1, exportedAt: new Date().toISOString(), revision: meta?.revision ?? 0, rooms, attempts, archivedAttempts, paperHistory, audit: JSON.parse(meta?.audit ?? '[]') };
}

// Public schedules must not load every student's paper or compete for the write lock.
export async function readPublicRooms() {
  if (!env.DB) fail('Chưa kết nối được cơ sở dữ liệu phòng thi.', 503);
  const db = env.DB!.withSession('first-primary');
  const [result] = await db.batch([
    db.prepare("SELECT key, payload FROM exam_documents WHERE key LIKE 'room:%'")
  ]);
  const docs = new Map((result.results as { key: string; payload: string }[]).map(d => [d.key, d.payload]));
  return initialState().rooms.map(room => docs.has('room:' + room.id) ? JSON.parse(docs.get('room:' + room.id)!) as typeof room : room);
}
