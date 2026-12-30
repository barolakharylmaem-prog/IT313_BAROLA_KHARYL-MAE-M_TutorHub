import type { Booking, TutoringSession } from '../types';

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];


export function timeToMinutes(time: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return NaN;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return NaN;
  return hours * 60 + minutes;
}


export function formatTime(time: string): string {
  const total = timeToMinutes(time);
  if (Number.isNaN(total)) return time;
  const hours24 = Math.floor(total / 60);
  const minutes = total % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

export function formatSessionSchedule(session: Pick<TutoringSession, 'dayOfWeek' | 'startTime' | 'endTime'>): string {
  const day = DAY_NAMES[session.dayOfWeek] ?? '';
  return `${day} · ${formatTime(session.startTime)} – ${formatTime(session.endTime)}`;
}


export function doSchedulesOverlap(
  a: Pick<TutoringSession, 'dayOfWeek' | 'startTime' | 'endTime'>,
  b: Pick<TutoringSession, 'dayOfWeek' | 'startTime' | 'endTime'>,
): boolean {
  if (a.dayOfWeek !== b.dayOfWeek) return false;
  const aStart = timeToMinutes(a.startTime);
  const aEnd = timeToMinutes(a.endTime);
  const bStart = timeToMinutes(b.startTime);
  const bEnd = timeToMinutes(b.endTime);
  if ([aStart, aEnd, bStart, bEnd].some(Number.isNaN)) return false;
  return aStart < bEnd && bStart < aEnd;
}


export function findConflictingBooking(
  candidate: Pick<TutoringSession, 'id' | 'title' | 'dayOfWeek' | 'startTime' | 'endTime'>,
  bookings: Pick<Booking, 'sessionId' | 'status' | 'session'>[],
): Pick<Booking, 'sessionId' | 'status' | 'session'> | undefined {
  return bookings.find(
    (booking) =>
      booking.status === 'confirmed' &&
      booking.sessionId !== candidate.id &&
      doSchedulesOverlap(candidate, booking.session),
  );
}


export function hasDuplicateBooking(
  sessionId: string,
  bookings: Pick<Booking, 'sessionId' | 'status'>[],
): boolean {
  return bookings.some((booking) => booking.sessionId === sessionId && booking.status === 'confirmed');
}


export function getNextOccurrence(
  session: Pick<TutoringSession, 'dayOfWeek' | 'startTime'>,
  from: Date = new Date(),
): Date {
  const [hours, minutes] = session.startTime.split(':').map(Number);
  const result = new Date(from);
  result.setHours(hours || 0, minutes || 0, 0, 0);
  const daysAhead = (session.dayOfWeek - from.getDay() + 7) % 7;
  result.setDate(result.getDate() + daysAhead);
  if (result.getTime() <= from.getTime()) {
    result.setDate(result.getDate() + 7);
  }
  return result;
}