"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface StatsData {
  streak: number;
  days: { date: string; count: number }[];
}

const color = (count: number) => {
  if (count === 0) return "bg-[var(--lean-border)]";
  if (count < 3) return "bg-emerald-500/20";
  if (count < 5) return "bg-emerald-500/40";
  return "bg-emerald-500";
};

export const ConsistencyCard: React.FC<{ activeDays?: number }> = ({ activeDays }) => {
  const [data, setData] = useState<StatsData | null>(null);

  useEffect(() => {
    let isMounted = true;
    api.getStats().then((d) => { if (isMounted) setData(d); }).catch(() => {});
    return () => { isMounted = false; };
  }, []);

  if (!data) return null;

  const weeks: { date: string; count: number }[][] = [];
  for (let i = 0; i < data.days.length; i += 7) weeks.push(data.days.slice(i, i + 7));

  return (
    <div className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-3xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Konsistensi Harian</span>
          <h3 className="text-xl font-bold text-[var(--lean-text)]">Latihan & Kebiasaan</h3>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-emerald-400">
            {data.streak}
          </p>
          <p className="text-[10px] text-[var(--lean-text-muted)] font-mono">
            hari beruntun{activeDays != null ? ` · ${activeDays} hari aktif` : ""}
          </p>
        </div>
      </div>
      <div className="flex justify-between">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((d) => (
              <div
                key={d.date}
                title={`${d.date} — ${d.count}/6 kebiasaan`}
                className={`w-4 h-4 rounded-[4px] ${color(d.count)}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between text-[10px] text-[var(--lean-text-muted)] font-mono pt-1">
        <span>Sedikit</span>
        <div className="flex items-center gap-1">
          {["bg-[var(--lean-border)]", "bg-emerald-500/20", "bg-emerald-500/40", "bg-emerald-500"].map((c) => (
            <span key={c} className={`w-3 h-3 rounded-[3px] ${c}`} />
          ))}
        </div>
        <span>Banyak</span>
      </div>
    </div>
  );
};


