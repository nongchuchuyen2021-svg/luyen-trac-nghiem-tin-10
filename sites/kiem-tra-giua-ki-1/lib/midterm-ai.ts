import { env, waitUntil } from 'cloudflare:workers';
import { transaction } from './midterm-storage';
import { evaluate, testAIConnection as testConnection, type AIProvider } from './midterm-ai-evaluate';
export type { AIProvider } from './midterm-ai-evaluate';
import { AIServiceError } from './midterm-ai-error';
import type { Attempt, MidtermState } from './midterm-types';

const settings = env as unknown as Record<string, string | undefined>;

export function testAIConnection(ai: AIProvider) { return testConnection(ai, settings); }

export function compatibleAIModel(provider: AIProvider['provider'], model?: string) {
  const value = model?.trim();
  if (provider === 'gemini') return !value || /^gemini-(1\.5|2\.0)(?:-|$)/.test(value) ? 'gemini-3.5-flash-lite' : value;
  return value || 'gpt-4.1-mini';
}

export function getAIProvider(s?: MidtermState): AIProvider | null {
  if (s?.aiConfig?.apiKey?.trim()) {
    return {
      provider: s.aiConfig.provider,
      key: s.aiConfig.apiKey.trim(),
      model: compatibleAIModel(s.aiConfig.provider, s.aiConfig.model),
    };
  }
  const explicit = settings.MIDTERM_AI_PROVIDER?.trim().toLowerCase();
  if (explicit === 'gemini') {
    const key = settings.GEMINI_API_KEY?.trim();
    if (!key) return null;
    return { provider: 'gemini', key, model: compatibleAIModel('gemini', settings.MIDTERM_AI_MODEL) };
  }
  if (explicit === 'openai') {
    const key = settings.OPENAI_API_KEY?.trim();
    if (!key) return null;
    return { provider: 'openai', key, model: settings.MIDTERM_AI_MODEL?.trim() || 'gpt-4.1-mini' };
  }
  if (settings.GEMINI_API_KEY?.trim()) {
    return { provider: 'gemini', key: settings.GEMINI_API_KEY.trim(), model: compatibleAIModel('gemini', settings.MIDTERM_AI_MODEL) };
  }
  if (settings.OPENAI_API_KEY?.trim()) {
    return { provider: 'openai', key: settings.OPENAI_API_KEY.trim(), model: settings.MIDTERM_AI_MODEL?.trim() || 'gpt-4.1-mini' };
  }
  return null;
}

export function aiConfigured(s?: MidtermState) { return getAIProvider(s) !== null; }
export function aiEligible(a: Attempt, now = Date.now()) {
  if (a.submittedAt === null || !a.paper) return false;
  if (a.aiGrade?.status === 'queued') return true;
  if (a.aiGrade?.status === 'running') return now - a.aiGrade.startedAt > 60000
    && (a.aiGrade.regrade === true || a.essayScores.every(v => v === null));
  return !a.aiGrade && a.essayScores.every(v => v === null);
}

// Run after commit; a CAS callback may execute repeatedly under contention.
export function scheduleAI(ids: string[], s?: MidtermState) {
  if (!aiConfigured(s) || !ids.length) return;
  waitUntil(Promise.all(ids.map(id => gradeAttempt(id))).catch(() => {
    console.error('Midterm AI task failed; submissions are preserved.');
  }));
}

export async function gradeAttempt(id: string) {
  let ai: AIProvider | null = null;
  const requestId = crypto.randomUUID();
  const snapshot = await transaction(s => {
    ai = getAIProvider(s);
    if (!ai) return null;
    const a = s.attempts.find(a => a.id === id);
    if (!a || !aiEligible(a)) return null;
    a.aiGrade = { status: 'running', requestId, startedAt: Date.now(), model: ai.model, regrade: a.aiGrade?.regrade === true };
    return structuredClone(a);
  }, false);
  if (!snapshot || !ai) return;
  try {
    const results = await evaluate(snapshot, ai, settings);
    await transaction(s => {
      const a = s.attempts.find(a => a.id === id);
      // Teacher edits and newer jobs always win over an in-flight AI request.
      if (!a || a.aiGrade?.requestId !== requestId || a.aiGrade.status !== 'running' || JSON.stringify(a.essayScores) !== JSON.stringify(snapshot.essayScores) || a.revision !== snapshot.revision || (a.paperVersion ?? 1) !== (snapshot.paperVersion ?? 1)) return;
      if (snapshot.essayScores.some(v => v !== null)) {
        a.gradeHistory ??= [];
        a.gradeHistory.push({ at: Date.now(), scores: [...snapshot.essayScores], feedback: snapshot.feedback, source: snapshot.gradeSource });
      }
      a.essayScores = results.map(r => r.score);
      a.feedback = results.map((r, i) => `Tự luận ${i + 1}: ${r.feedback}`).join('\n');
      a.gradeSource = 'ai';
      a.aiGrade = { ...a.aiGrade, status: 'done', completedAt: Date.now(), results };
      s.audit.push({ at: Date.now(), roomId: a.roomId, action: 'AI chấm tự luận: ' + a.studentId });
    }, false);
  } catch (e) {
    await transaction(s => {
      const a = s.attempts.find(a => a.id === id);
      if (a?.aiGrade?.requestId === requestId && a.aiGrade.status === 'running') a.aiGrade = { ...a.aiGrade, status: 'failed', message: e instanceof AIServiceError ? e.message : 'Chưa chấm được bằng AI. Bài đã lưu; thầy có thể thử lại hoặc chấm tay.' };
    }, false);
  }
}
