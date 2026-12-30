import type { TutoringSession } from '../types';

export function doSchedulesOverlap(
  a: Pick<TutoringSession, 'dayOfWeek' | 'startTime' | 'endTime'>,
  b: Pick<TutoringSession, 'dayOfWeek' | 'startTime' | 'endTime'>
): boolean {
  if (a.dayOfWeek !== b.dayOfWeek) {
    return false;
  }

  return a.startTime < b.endTime &&
         a.endTime > b.startTime;
}