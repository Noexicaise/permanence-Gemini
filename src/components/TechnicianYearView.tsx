import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { CODE_MAP, SHIFT_CODES, ShiftCode, Technician } from '../types/roster';
import { getYearWeeks2027 } from '../utils/rosterRules';

interface Props {
  technician: Technician;
  entries: Record<string, ShiftCode>;
  holidays: Record<string, string>;
  onUpdateCell: (techId: string, date: string, code: ShiftCode | null) => void;
  onBack: () => void;
}

export const TechnicianYearView: React.FC<Props> = ({
  technician,
  entries,
  holidays,
  onUpdateCell,
  onBack,
}) => {
  const weeks = getYearWeeks2027();

  // Compteurs annuels de garde
  let countAM = 0;
  let countPM = 0;
  let countALL = 0;
  let countTW = 0;

  weeks.forEach((w) => {
    w.days.forEach((d) => {
      if (holidays[d.date]) return;
      const code = entries[`${technician.id}_${d.date}`];
      if (code === 'AM') countAM++;
      if (code === 'PM') countPM++;
      if (code === 'ALL') countALL++;
      if (code === 'TW') countTW++;
    });
  });

  const totalShifts = countAM + countPM + countALL * 2;

  return (
    <div className="space-y-6">
      {/* En-tête fiche technicien */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to General</span>
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Duty roster 2027 — {technician.full_name}
            </h2>
            <div className="mt-1 flex items-center gap-4 text-xs text-slate-600">
              <span>
                Language (FR / NL) : <strong className="text-slate-900">{technician.language}</strong>
              </span>
              <span>
                Role in the team : <strong className="text-slate-900">{technician.role}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Compteurs annuels */}
        <div className="flex flex-wrap gap-3 text-xs">
          <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-center">
            <div className="text-sky-700">AM</div>
            <div className="text-base font-bold text-sky-950">{countAM}</div>
          </div>
          <div className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-center">
            <div className="text-orange-700">PM</div>
            <div className="text-base font-bold text-orange-950">{countPM}</div>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-center">
            <div className="text-emerald-700">ALL</div>
            <div className="text-base font-bold text-emerald-950">{countALL}</div>
          </div>
          <div className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-center">
            <div className="text-slate-600">Total Shifts</div>
            <div className="text-base font-bold text-slate-950">{totalShifts}</div>
          </div>
          <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-center">
            <div className="text-indigo-700">TW</div>
            <div className="text-base font-bold text-indigo-950">{countTW}</div>
          </div>
        </div>
      </div>

      {/* Grille annuelle 53 semaines */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {weeks.map((week) => (
          <div key={week.monday} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white">
              <span>Week {week.weekNumber}</span>
              <span className="text-slate-300">{week.monday.slice(0, 4)}</span>
            </div>
            <table className="w-full table-fixed text-center text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] text-slate-500">
                  {week.days.map((d) => (
                    <th key={d.date} className="py-1 font-medium">
                      {d.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {week.days.map((d) => {
                    const isHol = Boolean(holidays[d.date]);
                    const val = entries[`${technician.id}_${d.date}`] || '';
                    const meta = val ? CODE_MAP[val as ShiftCode] : null;

                    if (isHol) {
                      return (
                        <td key={d.date} className="bg-slate-900 py-2 text-[10px] text-amber-300" title={holidays[d.date]}>
                          Férié
                        </td>
                      );
                    }

                    return (
                      <td key={d.date} className="p-1">
                        <select
                          value={val}
                          onChange={(e) =>
                            onUpdateCell(technician.id, d.date, (e.target.value || null) as ShiftCode | null)
                          }
                          className={`w-full cursor-pointer rounded border py-1 text-center text-[11px] font-bold ${
                            meta
                              ? `${meta.bg} ${meta.text} ${meta.border}`
                              : 'border-slate-200 bg-white text-slate-400'
                          }`}
                        >
                          <option value="">-</option>
                          {SHIFT_CODES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.code}
                            </option>
                          ))}
                        </select>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
};
