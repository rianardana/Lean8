"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";

const HABIT_KEYS = ["workout", "ifCompleted", "proteinCompleted", "waterCompleted", "sleepCompleted", "noSnack"] as const;

const habitLabel = (key: string) => {
  const labels: Record<string, string> = {
    workout: "Gerak",
    ifCompleted: "Puasa/Surplus",
    proteinCompleted: "Protein",
    waterCompleted: "Air",
    sleepCompleted: "Tidur",
    noSnack: "No Snack",
  };
  return labels[key] ?? key;
};

export const HabitHistoryView: React.FC = () => {
  const [data, setData] = useState<{ date: string; count: number; habits: Record<string, boolean> | null }[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<"30" | "90">("30");

  useEffect(() => {
    let mounted = true;
    const loadCalendar = async () => {
      setLoading(true);
      try {
        const cal = await api.getProgressCalendar();
        if (!mounted) return;
        const days = cal.days.slice(0, range === "30" ? 30 : 90).reverse();
        setData(days.map((d) => ({
          date: d.date,
          count: d.habitCount,
          habits: d.habits ? Object.fromEntries(HABIT_KEYS.map((k) => [k, (d.habits as Record<string, boolean>)[k]])) : null,
        })));
      } catch {
        if (mounted) setData([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadCalendar();
    return () => { mounted = false; };
  }, [range]);

  if (loading) return <div className="h-64 animate-pulse rounded-3xl border border-[var(--lean-border)] bg-[var(--lean-surface)]" aria-label="Memuat riwayat kebiasaan" />;
  if (!data || data.length === 0) return (
    <div className="text-center py-12 text-[var(--lean-text-muted)]">Belum ada data riwayat kebiasaan.</div>
  );

  const avg = data.reduce((s, d) => s + d.count, 0) / data.length;
  const best = Math.max(...data.map((d) => d.count));
  const activeDays = data.filter((d) => d.count > 0).length;

  return (
    <section className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-3xl p-5 sm:p-6 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Riwayat Kebiasaan</span>
          <h3 className="text-xl font-bold text-[var(--lean-text)]">Sejarah Harian</h3>
        </div>
        <div className="flex gap-2">
          {["30", "90"].map((r) => (
            <button
              key={r}
              onClick={() => setRange(r as "30" | "90")}
              className={`px-3 py-1 rounded-xl text-xs font-medium border transition ${range === r ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40" : "bg-[var(--lean-surface)]/40 text-[var(--lean-text-muted)] border-[var(--lean-border)] hover:border-emerald-500/50"}`}
            >
              {r} hari
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-[var(--lean-surface)]/40 rounded-2xl p-3">
          <p className="text-[10px] text-[var(--lean-text-muted)]">Rata-rata/hari</p>
          <p className="text-xl font-bold text-emerald-400">{avg.toFixed(1)}/6</p>
        </div>
        <div className="bg-[var(--lean-surface)]/40 rounded-2xl p-3">
          <p className="text-[10px] text-[var(--lean-text-muted)]">Hari aktif</p>
          <p className="text-xl font-bold text-[var(--lean-text)]">{activeDays}/{data.length}</p>
        </div>
        <div className="bg-[var(--lean-surface)]/40 rounded-2xl p-3">
          <p className="text-[10px] text-[var(--lean-text-muted)]">Hari terbaik</p>
          <p className="text-xl font-bold text-[var(--lean-text)]">{best}/6</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-[10px] text-[var(--lean-text-muted)] uppercase tracking-wider border-b border-[var(--lean-border)]">
              <th className="pb-2 font-mono">Tanggal</th>
              {HABIT_KEYS.map((k) => (
                <th key={k} className="pb-2 w-10 text-center font-mono">{habitLabel(k).slice(0, 4)}</th>
              ))}
              <th className="pb-2 text-right font-mono">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.date} className="border-b border-[var(--lean-border)]/50 hover:bg-[var(--lean-surface)]/30 transition-colors">
                <td className="py-2 text-xs font-mono text-[var(--lean-text-muted)]">{d.date}</td>
                {HABIT_KEYS.map((k) => (
                  <td key={k} className="w-10 text-center">
                    {d.habits?.[k] ? (
                      <span className="text-emerald-400" aria-label={habitLabel(k)}>●</span>
                    ) : (
                      <span className="text-[#232e3a]" aria-label={habitLabel(k)}>○</span>
                    )}
                  </td>
                ))}
                <td className="py-2 text-xs font-mono text-right text-[var(--lean-text-muted)]">{d.count}/6</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-[var(--lean-text-muted)] text-center">
        ● terselesaikan · ○ belum · Data bersifat pribadi dan tidak menghitung nilai diri.
      </p>
    </section>
  );
};


