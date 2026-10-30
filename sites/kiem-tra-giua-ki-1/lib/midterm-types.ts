import type { AIGrade } from './midterm-ai-result';
export const MIDTERM_CLASSES = ["10A1", "10A3", "10A4"] as const;
export type MidtermClass = typeof MIDTERM_CLASSES[number];
export type Paper = {
  mc: { id: string; lesson: number; level: string; q: string; code?: string; options: string[]; answer: number }[];
  tf: { id: string; lesson: number; level: string; context: string; code?: string; statements: { text: string; answer: boolean }[] }[];
  essays: { id: string; lesson: number; level: string; q: string; code?: string; answer: string; rubric: string[] }[];
};
export type PublicPaper = {
  mc: Omit<Paper["mc"][number], "answer">[];
  tf: (Omit<Paper["tf"][number], "statements"> & { statements: { text: string }[] })[];
  essays: Omit<Paper["essays"][number], "answer" | "rubric">[];
};
export type ExamAnswers = { mc: (number | null)[]; tf: (boolean | null)[][]; essays: string[] };
export type Room = {
  id: MidtermClass; opensAt: string; closesAt: string; duration: number;
  status: "draft" | "waiting" | "running" | "closed";
  codeHash: string; startedAt: number | null; endsAt: number | null;
  individualTiming?: boolean; allowLate: boolean; roster: { id: string; name: string }[];
};
export type Attempt = {
  id: string; roomId: MidtermClass; studentId: string; name: string; tokenHash: string;
  startedAt?: number; endsAt?: number; joinedAt: number; lastSeen: number; paper: Paper | null; answers: ExamAnswers;
  revision: number; savedAt: number | null; submittedAt: number | null;
  objectiveScore: number | null; essayScores: (number | null)[]; feedback: string;
  aiGrade?: AIGrade; gradeSource?: 'ai' | 'teacher';
  gradeHistory?: { at: number; scores: (number | null)[]; feedback: string; source?: 'ai' | 'teacher' }[];
  paperVersion?: number; tabSwitchCount?: number; lastTabEventId?: string; lastPaperChangeAt?: number;
};
export type AIConfig = { provider: 'gemini' | 'openai'; apiKey: string; model: string; updatedAt: number };
export type AIConfigInfo = { provider: 'gemini' | 'openai'; model: string; maskedKey: string; updatedAt: number };
export type SheetsBackupStatus = { requestId: string; startedAt: number; status: 'running' | 'success' | 'failed' | 'empty'; lastSuccessAt: number | null; count: number; message: string };
export type MidtermState = { version: 1; rooms: Room[]; attempts: Attempt[]; presence?: Record<string, number>; archiveWrites?: { key: string; payload: string }[]; sheetsBackup?: SheetsBackupStatus; aiConfig?: AIConfig; security?: { adminPasswordHash:string; adminSessionVersion:number; changedAt:number }; audit: { at: number; roomId: string; action: string }[] };
export type StudentView = {
  now: number; room: Pick<Room, "id" | "status" | "opensAt" | "closesAt" | "duration" | "endsAt" | "individualTiming">;
  attempt: { startedAt?: number; endsAt?: number | null; id: string; name: string; studentId: string; revision: number; savedAt: number | null; submittedAt: number | null; answers: ExamAnswers; paper: PublicPaper | null; paperVersion?: number; tabSwitchCount?: number; objectiveResult?: ObjectiveResult };
};
export type ObjectiveResult = { mc: number; tf: number; total: number; mcCorrect: number; mcTotal: number; tfItems: { correct: number; points: number }[] };
