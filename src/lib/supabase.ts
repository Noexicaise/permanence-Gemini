import { createClient } from '@supabase/supabase-js';
import { RosterEntry, ShiftCode, Technician, WeekRequirement } from '../types/roster';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

const SEED_TECHNICIANS: Technician[] = [
  { id: 't1', full_name: 'Bolen Christophe', language: 'FR', role: 'AMG', active: true, sort_order: 1 },
  { id: 't2', full_name: 'Burhin Eric', language: 'FR', role: 'Support', active: true, sort_order: 2 },
  { id: 't3', full_name: 'Descamps Olivier', language: 'FR', role: 'Support', active: true, sort_order: 3 },
  { id: 't4', full_name: 'Neerinckx Patrick', language: 'NL', role: 'Support', active: true, sort_order: 4 },
  { id: 't5', full_name: 'Speliers Wesly', language: 'NL', role: 'Support', active: true, sort_order: 5 },
  { id: 't6', full_name: 'Vlaeminck Marnix', language: 'NL', role: 'Support', active: true, sort_order: 6 },
  { id: 't7', full_name: 'Dardenne Marc', language: 'FR', role: 'Support', active: true, sort_order: 7 },
  { id: 't8', full_name: 'Andre Raphaël', language: 'FR', role: 'Support', active: true, sort_order: 8 },
  { id: 't9', full_name: 'Beguin Benjamin', language: 'FR', role: 'Support', active: true, sort_order: 9 },
  { id: 't10', full_name: 'Coche Nicolas', language: 'FR', role: 'Support', active: true, sort_order: 10 },
  { id: 't11', full_name: 'Dernoncourt Raphael', language: 'FR', role: 'Support', active: true, sort_order: 11 },
  { id: 't12', full_name: 'Etienne Lorine', language: 'FR', role: 'Support', active: true, sort_order: 12 },
  { id: 't13', full_name: 'Libert Maverick', language: 'FR', role: 'Support', active: true, sort_order: 13 },
  { id: 't14', full_name: 'Maes Erwin', language: 'NL', role: 'Support', active: true, sort_order: 14 },
  { id: 't15', full_name: 'Manil Nicolas', language: 'FR', role: 'Support', active: true, sort_order: 15 },
  { id: 't16', full_name: 'Staljanssens Diederik', language: 'NL', role: 'Support', active: true, sort_order: 16 },
  { id: 't17', full_name: 'Vairon Mathieu', language: 'FR', role: 'Support', active: true, sort_order: 17 },
  { id: 't18', full_name: 'Vermoesen Kristof', language: 'NL', role: 'Support', active: true, sort_order: 18 },
  { id: 't19', full_name: 'Nicaise Julien', language: 'FR', role: 'Coordinator', active: true, sort_order: 19 },
];

const SEED_ENTRIES: Record<string, ShiftCode> = {
  't1_2027-01-11': 'TW', 't1_2027-01-12': 'AM', 't1_2027-01-13': 'TW', 't1_2027-01-14': 'AM', 't1_2027-01-15': 'TW',
  't6_2027-01-11': 'TW', 't6_2027-01-12': 'TW', 't6_2027-01-13': 'PT', 't6_2027-01-14': 'TW', 't6_2027-01-15': 'ALL',
  't8_2027-01-11': 'AM',
  't9_2027-01-11': 'TW', 't9_2027-01-12': 'AM', 't9_2027-01-13': 'PT', 't9_2027-01-14': 'TW', 't9_2027-01-15': 'TW',
  't10_2027-01-11': 'PM', 't10_2027-01-13': 'ALL',
  't11_2027-01-11': 'TW', 't11_2027-01-12': 'AM', 't11_2027-01-13': 'AM', 't11_2027-01-14': 'TW', 't11_2027-01-15': 'TW',
  't12_2027-01-11': 'TW', 't12_2027-01-12': 'TW', 't12_2027-01-13': 'PM', 't12_2027-01-14': 'TW', 't12_2027-01-15': 'AM',
  't13_2027-01-11': 'AM', 't13_2027-01-12': 'AM', 't13_2027-01-13': 'TW', 't13_2027-01-14': 'TW', 't13_2027-01-15': 'TW',
  't14_2027-01-11': 'TW', 't14_2027-01-12': 'TW', 't14_2027-01-13': 'TW', 't14_2027-01-14': 'AM', 't14_2027-01-15': 'PM',
  't15_2027-01-11': 'TW', 't15_2027-01-12': 'PM', 't15_2027-01-13': 'TW', 't15_2027-01-14': 'PM', 't15_2027-01-15': 'TW',
  't16_2027-01-11': 'TW', 't16_2027-01-12': 'TW', 't16_2027-01-13': 'TW', 't16_2027-01-14': 'PM', 't16_2027-01-15': 'PM',
  't17_2027-01-11': 'TW', 't17_2027-01-12': 'AM', 't17_2027-01-13': 'AM', 't17_2027-01-14': 'TW', 't17_2027-01-15': 'TW',
  't18_2027-01-11': 'TW', 't18_2027-01-12': 'TW', 't18_2027-01-13': 'TW', 't18_2027-01-14': 'AM', 't18_2027-01-15': 'AM',
};

const SEED_HOLIDAYS: Record<string, string> = {
  '2027-01-01': 'Nouvel An',
  '2027-03-29': 'Lundi de Pâques',
  '2027-05-06': 'Ascension',
  '2027-05-17': 'Lundi de Pentecôte',
  '2027-07-21': 'Fête nationale',
  '2027-11-01': 'Toussaint',
  '2027-11-11': 'Armistice',
};

const LS_KEY = 'duty_roster_2027_state_v1';

export async function loadInitialData(): Promise<{
  technicians: Technician[];
  entries: Record<string, ShiftCode>;
  requirements: Record<string, WeekRequirement>;
  holidays: Record<string, string>;
}> {
  if (supabase) {
    const [techRes, entriesRes, reqRes, holRes] = await Promise.all([
      supabase.from('technicians').select('*').eq('active', true).order('sort_order'),
      supabase.from('roster_entries').select('technician_id, work_date, code'),
      supabase.from('week_requirements').select('*'),
      supabase.from('public_holidays').select('*'),
    ]);

    const entries: Record<string, ShiftCode> = {};
    (entriesRes.data || []).forEach((row: RosterEntry) => {
      entries[`${row.technician_id}_${row.work_date}`] = row.code;
    });

    const requirements: Record<string, WeekRequirement> = {};
    (reqRes.data || []).forEach((row: WeekRequirement) => {
      requirements[row.week_start] = row;
    });

    const holidays: Record<string, string> = {};
    (holRes.data || []).forEach((row: { holiday_date: string; label: string }) => {
      holidays[row.holiday_date] = row.label;
    });

    return {
      technicians: (techRes.data as Technician[]) || SEED_TECHNICIANS,
      entries,
      requirements,
      holidays,
    };
  }

  // Fallback localStorage
  const raw = localStorage.getItem(LS_KEY);
  if (raw) {
    return JSON.parse(raw);
  }
  const initial = {
    technicians: SEED_TECHNICIANS,
    entries: SEED_ENTRIES,
    requirements: {},
    holidays: SEED_HOLIDAYS,
  };
  localStorage.setItem(LS_KEY, JSON.stringify(initial));
  return initial;
}

export async function saveShiftCode(
  technicianId: string,
  workDate: string,
  code: ShiftCode | null,
  currentState?: {
    technicians: Technician[];
    entries: Record<string, ShiftCode>;
    requirements: Record<string, WeekRequirement>;
    holidays: Record<string, string>;
  }
) {
  if (supabase) {
    if (!code) {
      await supabase
        .from('roster_entries')
        .delete()
        .match({ technician_id: technicianId, work_date: workDate });
    } else {
      await supabase
        .from('roster_entries')
        .upsert({ technician_id: technicianId, work_date: workDate, code }, { onConflict: 'technician_id,work_date' });
    }
    return;
  }

  if (currentState) {
    localStorage.setItem(LS_KEY, JSON.stringify(currentState));
  }
}

export async function saveWeekRequirement(
  req: WeekRequirement,
  currentState?: {
    technicians: Technician[];
    entries: Record<string, ShiftCode>;
    requirements: Record<string, WeekRequirement>;
    holidays: Record<string, string>;
  }
) {
  if (supabase) {
    await supabase.from('week_requirements').upsert(req, { onConflict: 'week_start' });
    return;
  }
  if (currentState) {
    localStorage.setItem(LS_KEY, JSON.stringify(currentState));
  }
}
