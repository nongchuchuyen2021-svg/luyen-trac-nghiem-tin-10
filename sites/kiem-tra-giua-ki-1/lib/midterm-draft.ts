import type { ExamAnswers } from './midterm-types';

export type Draft = { revision: number; answers: ExamAnswers };

export function validDraft(value: unknown): value is Draft {
  if (!value || typeof value !== 'object') return false;
  const d = value as Draft, a = d.answers;
  return Number.isSafeInteger(d.revision) && d.revision >= 0 && !!a
    && Array.isArray(a.mc) && a.mc.length === 16 && a.mc.every(v => v === null || (Number.isInteger(v) && v >= 0 && v <= 3))
    && Array.isArray(a.tf) && a.tf.length === 3 && a.tf.every(row => Array.isArray(row) && row.length === 4 && row.every(v => v === null || typeof v === 'boolean'))
    && Array.isArray(a.essays) && a.essays.length === 2 && a.essays.every(v => typeof v === 'string' && v.length <= 10000);
}

export function draftReceived(draft: Draft, receipt: Draft) {
  return receipt.revision >= draft.revision && JSON.stringify(receipt.answers) === JSON.stringify(draft.answers);
}
