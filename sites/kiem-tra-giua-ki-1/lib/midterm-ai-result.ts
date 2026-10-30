import type { Attempt } from './midterm-types';

export type AIGrade = {
  status: 'queued' | 'running' | 'done' | 'failed'; requestId: string; startedAt: number;
  regrade?: boolean;
  completedAt?: number; model: string; message?: string;
  results?: { id: string; criteria: { index: number; credit: number; feedback: string }[]; score: number; feedback: string }[];
};

// Compute grades locally from validated criterion credits. The provider cannot
// choose a total outside the exam scale or give credit to an empty answer.
export function validateAIResult(value: unknown, a: Omit<Attempt, 'tokenHash'>): NonNullable<AIGrade['results']> {
  const data = value as { essays?: { id: string; criteria: { index: number; credit: number; feedback: string }[]; feedback: string }[] };
  if (!a.paper || !data || !Array.isArray(data.essays) || data.essays.length !== a.paper.essays.length) throw Error('invalid-ai-output');
  return a.paper.essays.map((q, i) => {
    const result = data.essays![i];
    if (!q.rubric.length || result?.id !== q.id || !Array.isArray(result.criteria) || result.criteria.length !== q.rubric.length || typeof result.feedback !== 'string' || result.feedback.length > 350) throw Error('invalid-ai-output');
    result.criteria.forEach((c, index) => {
      if (!c || c.index !== index || ![0, 0.5, 1].includes(c.credit) || typeof c.feedback !== 'string' || c.feedback.length > 250) throw Error('invalid-ai-output');
    });
    const blank = !a.answers.essays[i].trim();
    const criteria = result.criteria.map(c => ({ ...c, credit: blank ? 0 : c.credit }));
    const score = Math.round(criteria.reduce((n, c) => n + c.credit, 0) * 1.5 / q.rubric.length * 100) / 100;
    return { id: q.id, criteria, score, feedback: blank ? 'Học sinh không trả lời.' : result.feedback };
  });
}

// Compare the exact paper, answers and grades observed before a browser request.
export function aiGradingBaseline(a: Omit<Attempt, 'tokenHash'>) {
  return JSON.stringify([a.revision, a.paperVersion ?? 1, a.paper, a.answers, a.essayScores, a.feedback, a.gradeSource ?? null, a.aiGrade ?? null]);
}
