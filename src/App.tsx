import React, { useEffect, useState } from 'react';
import { Database, HardDrive, Download } from 'lucide-react';
import {
  isSupabaseConfigured,
  loadInitialData,
  saveShiftCode,
  saveWeekRequirement,
  supabase,
} from './lib/supabase';
import { ShiftCode, Technician, WeekRequirement } from './types/roster';
import { getMonday, toISODate } from './utils/rosterRules';
import { GeneralWeekView } from './components/GeneralWeekView';
import { TechnicianYearView } from './components/TechnicianYearView';

export function App() {
  const [loading, setLoading] = useState(true);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [entries, setEntries] = useState<Record<string, ShiftCode>>({});
  const [requirements, setRequirements] = useState<Record<string, WeekRequirement>>({});
  const [holidays, setHolidays] = useState<Record<string, string>>({});

  // Démarrage sur la semaine du 11/01/2027 comme dans le classeur
  const [monday, setMonday] = useState<Date>(() => getMonday('2027-01-11'));
  const [activeTechId, setActiveTechId] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData().then((data) => {
      setTechnicians(data.technicians);
      setEntries(data.entries);
      setRequirements(data.requirements);
      setHolidays(data.holidays);
      setLoading(false);
    });

    if (supabase) {
      const channel = supabase
        .channel('roster-changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'roster_entries' },
          (payload) => {
            setEntries((prev) => {
              const next = { ...prev };
              if (payload.eventType === 'DELETE' && payload.old) {
                delete next[`${payload.old.technician_id}_${payload.old.work_date}`];
              } else if (payload.new) {
                next[`${payload.new.technician_id}_${payload.new.work_date}`] = payload.new.code;
              }
              return next;
            });
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, []);

  const mondayStr = toISODate(monday);
  const currentRequirement: WeekRequirement = requirements[mondayStr] || {
    week_start: mondayStr,
    min_am: 2,
    min_pm: 1,
    total_requested: 15,
  };

  const handleUpdateCell = async (techId: string, date: string, code: ShiftCode | null) => {
    const nextEntries = { ...entries };
    if (!code) {
      delete nextEntries[`${techId}_${date}`];
    } else {
      nextEntries[`${techId}_${date}`] = code;
    }
    setEntries(nextEntries);
    await saveShiftCode(techId, date, code, {
      technicians,
      entries: nextEntries,
      requirements,
      holidays,
    });
  };

  const handleUpdateRequirement = async (req: WeekRequirement) => {
    const nextReqs = { ...requirements, [req.week_start]: req };
    setRequirements(nextReqs);
    await saveWeekRequirement(req, {
      technicians,
      entries,
      requirements: nextReqs,
      holidays,
    });
  };

  const handleExportCSV = () => {
    const rows = [['Technician', 'Language', 'Role', 'Date', 'Code']];
    technicians.forEach((t) => {
      Object.entries(entries).forEach(([key, code]) => {
        if (key.startsWith(`${t.id}_`)) {
          const date = key.split('_')[1];
          rows.push([t.full_name, t.language, t.role, date, code]);
        }
      });
    });
    const csv = rows.map((r) => r.join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'permanence_2027.csv';
    a.click();
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-600">Chargement du planning 2027...</div>;
  }

  const activeTech = technicians.find((t) => t.id === activeTechId) || null;

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Barre supérieure façon onglets Excel */}
      <header className="border-b border-slate-300 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              Service Desk — Permanence 2027
            </h1>
            {isSupabaseConfigured ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                <Database className="h-3.5 w-3.5" /> Supabase connecté
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                <HardDrive className="h-3.5 w-3.5" /> Mode local (sans Supabase)
              </span>
            )}
          </div>

          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>

        {/* Navigation par onglets (General + Techniciens) */}
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pt-1">
          <button
            onClick={() => setActiveTechId(null)}
            className={`whitespace-nowrap rounded-t-lg border-x border-t px-4 py-2 text-xs font-bold transition ${
              activeTechId === null
                ? 'border-slate-300 bg-slate-100 text-slate-900'
                : 'border-transparent bg-slate-700 text-white hover:bg-slate-600'
            }`}
          >
            General
          </button>
          {technicians.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTechId(t.id)}
              className={`whitespace-nowrap rounded-t-lg border-x border-t px-3 py-2 text-xs font-semibold transition ${
                activeTechId === t.id
                  ? 'border-slate-300 bg-slate-100 text-slate-900'
                  : 'border-transparent bg-slate-600 text-slate-100 hover:bg-slate-500'
              }`}
            >
              {t.full_name}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {activeTech ? (
          <TechnicianYearView
            technician={activeTech}
            entries={entries}
            holidays={holidays}
            onUpdateCell={handleUpdateCell}
            onBack={() => setActiveTechId(null)}
          />
        ) : (
          <GeneralWeekView
            monday={monday}
            onChangeMonday={setMonday}
            technicians={technicians}
            entries={entries}
            holidays={holidays}
            requirement={currentRequirement}
            onUpdateCell={handleUpdateCell}
            onUpdateRequirement={handleUpdateRequirement}
            onSelectTechnician={(id) => setActiveTechId(id)}
          />
        )}
      </main>
    </div>
  );
}

export default App;
