import type { Attempt, Room } from './midterm-types';

export const searchName = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim().replace(/\s+/g, ' ');
export const hasName = (name: string, query: string) => searchName(name).includes(searchName(query));
export const needsGrading = (a: Pick<Attempt, 'submittedAt' | 'essayScores'>) => a.submittedAt !== null && a.essayScores.some(v => v === null);
export const aiInProgress = (a: Pick<Attempt, 'aiGrade'>, now = Date.now()) => (a.aiGrade?.status === 'queued' || a.aiGrade?.status === 'running') && now - a.aiGrade.startedAt < 60000;
export function gradingStatus(a: Pick<Attempt, 'submittedAt' | 'essayScores' | 'aiGrade' | 'gradeSource'>) {
  if (a.submittedAt === null) return 'Chưa nộp bài';
  const hasScores = a.essayScores.some(v => v !== null);
  if (a.aiGrade?.status === 'queued' || a.aiGrade?.status === 'running') return hasScores ? 'AI đang chấm lại · đang giữ điểm cũ' : 'AI đang chấm';
  if (a.aiGrade?.status === 'failed' && a.aiGrade.message !== 'Giáo viên đã chấm trực tiếp.') return hasScores ? 'AI lỗi · đã giữ nguyên điểm cũ' : 'AI lỗi · có thể thử lại';
  if (a.gradeSource === 'teacher') return 'Giáo viên đã chấm';
  if (a.gradeSource === 'ai') return 'AI đã chấm · cần đối chiếu';
  return needsGrading(a) ? 'Đã nộp · chờ chấm tự luận' : 'Đã chấm tự luận';
}
export const unresponsive = (a: Pick<Attempt, 'submittedAt' | 'lastSeen'>, room: Pick<Room, 'status'>, now: number) => a.submittedAt === null && (room.status === 'waiting' || room.status === 'running') && now - a.lastSeen > 25000;
export function remainingTime(endsAt: number | null, now: number) {
  const seconds = Math.max(0, Math.ceil(((endsAt ?? now) - now) / 1000));
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
}
