import React from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, Calendar } from 'lucide-react';
import { CODE_MAP, SHIFT_CODES, ShiftCode, Technician, WeekRequirement } from '../types/roster';
import { addDays, computeWeekCheckup, getISOWeekNumber, getWeekDays, toISODate } from '../utils/rosterRules';

interface Props {
  monday: Date;
  onChangeMonday: (newMonday: Date) => void;
  technicians: Technician[];
  entries: Record<string, ShiftCode>;
  holidays: Record<string, string>;
  requirement: WeekRequirement;
  onUpdateCell: (techId: string, date: string, code: ShiftCode | null) => void;
  onUpdateRequirement: (req: WeekRequirement) => void;
  onSelectTechnician: (techId: string) => void;
}

export const GeneralWeekView: React.FC<Props> = ({
  monday,
  onChangeMonday,
  technicians,
  entries,
  holidays,
  requirement,
  onUpdateCell,
  onUpdateRequirement,
  onSelectTechnician,
}) => {
  const weekDays = getWeekDays(monday);
  const weekNum = getISOWeekNumber(monday);
  const mondayStr = toISODate(monday);

  const checkup = computeWeekCheckup(
    weekDays.map((d) => d.date),
    entries,
    technicians.map((t) => t.id),
    holidays,
    requirement
  );

  return (
    <div className="space-y-6">
      {/* Barre de navigation semaine */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onChangeMonday(addDays(monday, -7))}
            className="rounded-lg border border-slate-300 p-2 hover:bg-slate-100"
            title="Semaine précédente"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Permanence calendar — Week {weekNum} ({monday.getFullYear()})
            </div>
            <div className="text-lg font-bold text-slate-900">
              Semaine du {weekDays[0].shortLabel} au {weekDays[4].shortLabel}
            </div>
          </div>
          <button
            onClick={() => onChangeMonday(addDays(monday, 7))}
            className="rounded-lg border border-slate-300 p-2 hover:bg-slate-100"
            title="Semaine suivante"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <Calendar className="h-4 w-4 text-slate-400" />
            <span>Aller à la date :</span>
            <input
              type="date"
              value={mondayStr}
              onChange={(e) => {
                if (e.target.value) {
                  const picked = new Date(e.target.value + 'T12:00:00');
                  const day = picked.getDay();
                  const diff = picked.getDate() - day + (day === 0 ? -6 : 1);
                  picked.setDate(diff);
                  onChangeMonday(picked);
                }
              }}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-medium text-slate-800"
            />
          </label>
        </div>
      </div>

      {/* Grille principale + Panneau Check-up / Légende */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Tableau des techniciens */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm xl:col-span-8">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-800 text-white">
                <th className="border-b border-slate-700 px-4 py-3 text-left font-semibold">Technician</th>
                {weekDays.map((d) => {
                  const isHol = Boolean(holidays[d.date]);
                  return (
                    <th key={d.date} className="border-b border-l border-slate-700 px-2 py-2.5 text-center font-semibold">
                      <div>{d.dayName}</div>
                      <div className="text-xs font-normal text-slate-300">{d.shortLabel}</div>
                      {isHol && (
                        <span className="mt-1 inline-block rounded bg-slate-950 px-1.5 py-0.5 text-[10px] text-amber-300">
                          {holidays[d.date]}
                        </span>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {technicians.map((tech) => (
                <tr key={tech.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-2 font-medium">
                    <button
                      onClick={() => onSelectTechnician(tech.id)}
                      className="flex items-center gap-2 text-left text-sky-700 hover:underline"
                    >
                      <span>{tech.full_name}</span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                        {tech.language}
                      </span>
                    </button>
                  </td>
                  {weekDays.map((d) => {
                    const isHol = Boolean(holidays[d.date]);
                    const val = entries[`${tech.id}_${d.date}`] || '';
                    const meta = val ? CODE_MAP[val as ShiftCode] : null;

                    if (isHol) {
                      return (
                        <td key={d.date} className="border-l border-slate-200 bg-slate-900 text-center text-xs text-slate-400">
                          Férié
                        </td>
                      );
                    }

                    return (
                      <td key={d.date} className="border-l border-slate-200 p-1 text-center">
                        <select
                          aria-label={`${tech.full_name} ${d.dayName}`}
                          value={val}
                          onChange={(e) =>
                            onUpdateCell(tech.id, d.date, (e.target.value || null) as ShiftCode | null)
                          }
                          className={`w-full cursor-pointer rounded-md border px-2 py-1.5 text-center text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                            meta
                              ? `${meta.bg} ${meta.text} ${meta.border}`
                              : 'border-transparent bg-transparent text-slate-400 hover:border-slate-200'
                          }`}
                        >
                          <option value="">—</option>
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
              ))}
            </tbody>
          </table>
        </div>

        {/* Colonne droite : Check-up & Légende */}
        <div className="space-y-6 xl:col-span-4">
          {/* Check-up */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white">
              Check-up couverture
            </div>
            <div className="p-4">
              <table className="w-full text-center text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-1.5 text-left">Metric</th>
                    {weekDays.map((d) => (
                      <th key={d.date} className="py-1.5">
                        {d.dayName.slice(0, 3)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  <tr>
                    <td className="py-2 text-left text-slate-700">Perm AM</td>
                    {checkup.days.map((d) => (
                      <td key={d.date} className="py-2 font-bold">
                        {d.isHoliday ? '—' : d.permAM}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 text-left text-slate-700">Perm PM</td>
                    {checkup.days.map((d) => (
                      <td key={d.date} className="py-2 font-bold">
                        {d.isHoliday ? '—' : d.permPM}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 text-left text-slate-700">Control</td>
                    {checkup.days.map((d) => (
                      <td key={d.date} className="py-2">
                        {d.isHoliday ? (
                          <span className="text-slate-400">Férié</span>
                        ) : d.isOk ? (
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-bold text-emerald-800">OK</span>
                        ) : (
                          <span className="rounded bg-rose-100 px-1.5 py-0.5 font-bold text-rose-800">KO</span>
                        )}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>

              {/* Paramètres minimums */}
              <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Min. AM per day</span>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={requirement.min_am}
                    onChange={(e) =>
                      onUpdateRequirement({ ...requirement, min_am: Number(e.target.value) || 0 })
                    }
                    className="w-16 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-center font-bold"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Min. PM per day</span>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={requirement.min_pm}
                    onChange={(e) =>
                      onUpdateRequirement({ ...requirement, min_pm: Number(e.target.value) || 0 })
                    }
                    className="w-16 rounded border border-amber-300 bg-amber-50 px-2 py-1 text-center font-bold"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Total requested (week)</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">
                      Actuel : {checkup.totalDutyShifts} /
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={requirement.total_requested}
                      onChange={(e) =>
                        onUpdateRequirement({ ...requirement, total_requested: Number(e.target.value) || 0 })
                      }
                      className="w-16 rounded border border-slate-300 px-2 py-1 text-center font-bold"
                    />
                  </div>
                </div>
              </div>

              <div
                className={`mt-4 flex items-center gap-2 rounded-lg p-2.5 text-xs font-semibold ${
                  checkup.weekOk
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {checkup.weekOk ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>Couverture semaine conforme aux seuils.</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>Sous-effectif détecté sur un créneau ou sur le total hebdo.</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Légende */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white">
              Legend
            </div>
            <div className="divide-y divide-slate-100 p-3 text-xs">
              {SHIFT_CODES.map((c) => (
                <div key={c.code} className="flex items-center gap-3 py-1.5">
                  <span
                    className={`w-12 rounded border py-0.5 text-center font-bold ${c.bg} ${c.text} ${c.border}`}
                  >
                    {c.code}
                  </span>
                  <span className="text-slate-700">{c.label}</span>
                </div>
              ))}
              <div className="pt-2.5 font-semibold text-rose-600">
                Only AM, PM and ALL count as duty shifts.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
