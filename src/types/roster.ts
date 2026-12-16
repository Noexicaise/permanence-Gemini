export type ShiftCode =
  | 'AM'
  | 'PM'
  | 'ALL'
  | 'TW'
  | 'N'
  | 'PT'
  | 'H'
  | 'B'
  | 'M'
  | 'S'
  | 'TR'
  | 'R';

export interface CodeMeta {
  code: ShiftCode;
  label: string;
  bg: string;
  text: string;
  border: string;
  countsAsDuty: boolean;
}

export const SHIFT_CODES: CodeMeta[] = [
  { code: 'AM', label: 'Morning (duty)', bg: 'bg-sky-200', text: 'text-sky-950', border: 'border-sky-300', countsAsDuty: true },
  { code: 'PM', label: 'Afternoon (duty)', bg: 'bg-orange-200', text: 'text-orange-950', border: 'border-orange-300', countsAsDuty: true },
  { code: 'ALL', label: 'Full day = AM + PM (duty)', bg: 'bg-emerald-200', text: 'text-emerald-950', border: 'border-emerald-300', countsAsDuty: true },
  { code: 'TW', label: 'TeleWorking', bg: 'bg-indigo-100', text: 'text-indigo-950', border: 'border-indigo-200', countsAsDuty: false },
  { code: 'N', label: 'New Entry', bg: 'bg-slate-200', text: 'text-slate-900', border: 'border-slate-300', countsAsDuty: false },
  { code: 'PT', label: 'Part Time', bg: 'bg-amber-200', text: 'text-amber-950', border: 'border-amber-300', countsAsDuty: false },
  { code: 'H', label: 'Holiday (leave)', bg: 'bg-pink-200', text: 'text-pink-950', border: 'border-pink-300', countsAsDuty: false },
  { code: 'B', label: 'Brussels', bg: 'bg-teal-200', text: 'text-teal-950', border: 'border-teal-300', countsAsDuty: false },
  { code: 'M', label: 'Sick', bg: 'bg-rose-300', text: 'text-rose-950', border: 'border-rose-400', countsAsDuty: false },
  { code: 'S', label: 'Syndicat (Union)', bg: 'bg-purple-200', text: 'text-purple-950', border: 'border-purple-300', countsAsDuty: false },
  { code: 'TR', label: 'Training', bg: 'bg-amber-300', text: 'text-amber-950', border: 'border-amber-400', countsAsDuty: false },
  { code: 'R', label: 'Office Reg', bg: 'bg-stone-300', text: 'text-stone-900', border: 'border-stone-400', countsAsDuty: false },
];

export const CODE_MAP: Record<ShiftCode, CodeMeta> = SHIFT_CODES.reduce(
  (acc, item) => ({ ...acc, [item.code]: item }),
  {} as Record<ShiftCode, CodeMeta>
);

export interface Technician {
  id: string;
  full_name: string;
  language: 'FR' | 'NL';
  role: string;
  active: boolean;
  sort_order: number;
}

export interface RosterEntry {
  technician_id: string;
  work_date: string; // YYYY-MM-DD
  code: ShiftCode;
}

export interface WeekRequirement {
  week_start: string; // YYYY-MM-DD (Monday)
  min_am: number;
  min_pm: number;
  total_requested: number;
}
