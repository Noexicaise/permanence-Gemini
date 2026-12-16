import { RosterEntry, ShiftCode, WeekRequirement } from '../types/roster';

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonday(dateInput: Date | string): Date {
  const d = typeof dateInput === 'string' ? new Date(dateInput + 'T12:00:00') : new Date(dateInput);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(12, 0, 0, 0);
  return d;
}

export function addDays(dateInput: Date | string, days: number): Date {
  const d = typeof dateInput === 'string' ? new Date(dateInput + 'T12:00:00') : new Date(dateInput);
  d.setDate(d.getDate() + days);
  return d;
}

export function getWeekDays(monday: Date): { date: string; dayName: string; shortLabel: string }[] {
  const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  return names.map((dayName, idx) => {
    const current = addDays(monday, idx);
    const iso = toISODate(current);
    const shortLabel = `${current.getDate()}/${current.getMonth() + 1}/${String(current.getFullYear()).slice(-2)}`;
    return { date: iso, dayName, shortLabel };
  });
}

export function getISOWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

export function getYearWeeks2027(): { weekNumber: number; monday: string; days: { date: string; label: string }[] }[] {
  // Semaine 53 fin 2026 (lundi 28 déc 2026) jusqu'à fin décembre 2027
  let cursor = new Date('2026-12-28T12:00:00');
  const end = new Date('2027-12-31T12:00:00');
  const weeks = [];
  const monthsFr = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

  while (cursor <= end) {
    const days = [0, 1, 2, 3, 4].map((offset) => {
      const d = addDays(cursor, offset);
      return {
        date: toISODate(d),
        label: `${d.getDate()}-${monthsFr[d.getMonth()]}`,
      };
    });
    weeks.push({
      weekNumber: getISOWeekNumber(cursor),
      monday: toISODate(cursor),
      days,
    });
    cursor = addDays(cursor, 7);
  }
  return weeks;
}

export interface DayCheckup {
  date: string;
  permAM: number;
  permPM: number;
  isHoliday: boolean;
  isOk: boolean;
}

export function computeWeekCheckup(
  weekDays: string[],
  entries: Record<string, ShiftCode>,
  technicianIds: string[],
  holidays: Record<string, string>,
  req: WeekRequirement
): { days: DayCheckup[]; totalDutyShifts: number; weekOk: boolean } {
  let totalDutyShifts = 0;

  const days = weekDays.map((date) => {
    const isHoliday = Boolean(holidays[date]);
    if (isHoliday) {
      return { date, permAM: 0, permPM: 0, isHoliday: true, isOk: true };
    }

    let permAM = 0;
    let permPM = 0;

    for (const techId of technicianIds) {
      const code = entries[`${techId}_${date}`];
      if (code === 'AM') {
        permAM += 1;
        totalDutyShifts += 1;
      } else if (code === 'PM') {
        permPM += 1;
        totalDutyShifts += 1;
      } else if (code === 'ALL') {
        permAM += 1;
        permPM += 1;
        totalDutyShifts += 2;
      }
    }

    const isOk = permAM >= req.min_am && permPM >= req.min_pm;
    return { date, permAM, permPM, isHoliday: false, isOk };
  });

  const weekOk = days.every((d) => d.isOk) && totalDutyShifts >= req.total_requested;
  return { days, totalDutyShifts, weekOk };
}
