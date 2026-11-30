"use client";

import type { DateField, PeriodPreset } from "@/lib/period";

export interface PeriodState {
  dateField: DateField;
  preset: PeriodPreset;
  month: string;
  from: string;
  to: string;
}

export default function PeriodFilter({ value, onChange }: {
  value: PeriodState;
  onChange: (value: PeriodState) => void;
}) {
  const set = (patch: Partial<PeriodState>) => onChange({ ...value, ...patch });
  const cls = "rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select className={cls} value={value.dateField} onChange={(e) => set({ dateField: e.target.value as DateField })}>
        <option value="System.CreatedDate">Created date</option>
        <option value="System.ChangedDate">Updated date</option>
        <option value="Microsoft.VSTS.Common.ClosedDate">Closed date</option>
      </select>
      <select className={cls} value={value.preset} onChange={(e) => set({ preset: e.target.value as PeriodPreset })}>
        <option value="all">All time</option>
        <option value="today">Today</option>
        <option value="thisWeek">This week</option>
        <option value="thisMonth">This month</option>
        <option value="lastMonth">Last month</option>
        <option value="thisQuarter">This quarter</option>
        <option value="lastQuarter">Last quarter</option>
        <option value="thisYear">This year</option>
        <option value="month">Monthly report</option>
        <option value="custom">Custom range</option>
      </select>
      {value.preset === "month" && <input type="month" className={cls} value={value.month} onChange={(e) => set({ month: e.target.value })} />}
      {value.preset === "custom" && <>
        <input type="date" className={cls} value={value.from} onChange={(e) => set({ from: e.target.value })} />
        <span className="text-sm text-slate-500">to</span>
        <input type="date" className={cls} value={value.to} onChange={(e) => set({ to: e.target.value })} />
      </>}
      <button type="button" className="rounded-xl border px-3 py-2.5 text-sm hover:bg-slate-100" onClick={() => onChange({ dateField: "System.ChangedDate", preset: "all", month: new Date().toISOString().slice(0,7), from: "", to: "" })}>Clear period</button>
    </div>
  );
}
