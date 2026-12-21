"use client";

import React, { useState, useEffect } from "react";
import { DailyLogData } from "@/types";
import { api } from "@/lib/api";
import { wibDate } from "@/lib/time";
import { Save, CheckCircle2, Calendar } from "lucide-react";

interface DailyCheckViewProps {
  onSaved?: () => void;
  initialDate?: string;
}

export const DailyCheckView: React.FC<DailyCheckViewProps> = ({ onSaved, initialDate }) => {
  const todayStr = wibDate();
  const [selectedDate, setSelectedDate] = useState<string>(initialDate ?? todayStr);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [xpGained, setXpGained] = useState<number>(0);

  const [log, setLog] = useState<DailyLogData>({
    date: todayStr, workout: false, ifCompleted: false, proteinCompleted: false,
    waterCompleted: false, sleepCompleted: false, noSnack: false, notes: "",
  });
  const [goal, setGoal] = useState<"cut" | "bulk">("cut");

  useEffect(() => {
    api.getSettings().then((s) => setGoal(s.goal ?? "cut")).catch(() => {});
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadDaily = async () => {
      setLoading(true);
      try {
        const data = await api.getDaily(selectedDate);
        if (isMounted) { setLog(data); setLoading(false); }
      } catch {
        if (isMounted) setLoading(false);
      }
    };
    loadDaily();
    return () => { isMounted = false; };
  }, [selectedDate]);

  const toggleHabit = (key: keyof Omit<DailyLogData, "id" | "date" | "notes" | "completedCount">) => {
    setLog((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await api.saveDaily(log);
      setLog(saved);
      setXpGained(saved.xpGained ?? 0);
      setSaveSuccess(true);
      if (onSaved) onSaved();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch { /* handled */ } finally { setSaving(false); }
  };

  const isBulk = goal === "bulk";

  const habits = [
    { id: "workout", title: "Gerak / Latihan", desc: "Latihan beban, kalistenik, atau jalan kaki 20+ menit", image: "/workout%20card.webp", completed: log.workout },
    { id: "ifCompleted", title: isBulk ? "Kalori Surplus" : "Puasa", desc: isBulk ? "Makan di atas maintenance, surplus 300-500 kcal" : "Patuhi jendela fasting 16:8 atau sesuai target", image: "/intermittent%20card.webp", completed: log.ifCompleted },
    { id: "proteinCompleted", title: "Target Protein", desc: "Tercapai asupan protein harian untuk memelihara otot", image: "/protein%20card.webp", completed: log.proteinCompleted },
    { id: "waterCompleted", title: "Air Putih", desc: "Minum minimal 2.5 - 3 Liter air putih per hari", image: "/water%20card.webp", completed: log.waterCompleted },
    { id: "sleepCompleted", title: "Tidur Cukup", desc: "Tidur 7-8 jam berkualitas & matikan layar tepat waktu", image: "/sleep%20card.webp", completed: log.sleepCompleted },
    { id: "noSnack", title: isBulk ? "Snack Sesuai Rencana" : "No Snack", desc: isBulk ? "Snack sehat / tambahan kalori untuk surplus" : "Bebas snack manis/olahan di luar jadwal makan utama", image: "/junkfood%20card.webp", completed: log.noSnack },
  ];

  const completedCount = habits.filter((h) => h.completed).length;

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
      <div className="bg-[var(--lean-surface)] backdrop-blur-md border border-[var(--lean-border)] rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Input Harian (&lt; 60 detik)</span>
            <h2 className="text-2xl font-bold text-[var(--lean-text)]">Daily Checklist</h2>
          </div>
          <div className="flex items-center gap-2 bg-[var(--lean-surface)]/50 px-3.5 py-2 rounded-2xl border border-[var(--lean-border)]">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="bg-transparent text-xs font-mono text-[var(--lean-text-muted)] focus:outline-none cursor-pointer" />
          </div>
        </div>
        <div className="space-y-2 pt-2 border-t border-[var(--lean-border)]">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--lean-text-muted)]">Habit Hari Ini</span>
            <span className="text-emerald-400 font-mono">{completedCount} dari 6 selesai</span>
          </div>
          <div className="w-full h-3 bg-[var(--lean-border)] rounded-full overflow-hidden p-0.5 border border-transparent">
            <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-300 shadow-sm shadow-emerald-500/30" style={{ width: `${(completedCount / 6) * 100}%` }} />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-[var(--lean-text-muted)] text-sm animate-pulse">Memuat checklist...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {habits.map((habit) => {
            return (
              <div key={habit.id} onClick={() => toggleHabit(habit.id as keyof Omit<DailyLogData, "id" | "date" | "notes" | "completedCount">)}
                className={`group cursor-pointer select-none rounded-2xl border p-4 transition-all duration-200 flex items-start justify-between gap-3 ${habit.completed ? "bg-emerald-500/10 border-emerald-500/40 shadow-md shadow-emerald-500/10" : "bg-[var(--lean-surface)]/40 border-[var(--lean-border)] hover:border-[var(--lean-border)]"}`}>
                <div className="flex items-start gap-3">
                  <img src={habit.image} alt={habit.title} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <h4 className={`text-sm font-semibold transition-colors ${habit.completed ? "text-[var(--lean-text)]" : "text-[var(--lean-text-muted)]"}`}>{habit.title}</h4>
                    </div>
                    <p className="text-xs text-[var(--lean-text-muted)] leading-relaxed">{habit.desc}</p>
                  </div>
                </div>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all duration-200 shrink-0 ${habit.completed ? "bg-emerald-500 border-emerald-400 text-slate-950 scale-110 shadow-sm shadow-emerald-500/50" : "border-[var(--lean-border)] bg-[var(--lean-surface)] text-transparent group-hover:border-emerald-500/50"}`}>
                  <CheckCircle2 className="w-4 h-4 stroke-[3]" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-3xl p-5 space-y-2">
        <label className="text-xs font-semibold text-[var(--lean-text-muted)]">Catatan Tambahan (Opsional)</label>
        <textarea rows={2} value={log.notes || ""} onChange={(e) => setLog((prev) => ({ ...prev, notes: e.target.value }))} placeholder="Tuliskan kendala, rasanya hari ini, atau mood latihan..." className="w-full bg-[var(--lean-surface)]/40 border border-[var(--lean-border)] rounded-xl p-3 text-xs text-[var(--lean-text-muted)] focus:outline-none focus:border-emerald-500 transition-colors placeholder:text-[var(--lean-text-muted)] resize-none" />
      </div>

      {saveSuccess && (
        <div className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-semibold animate-fade-in">
          <CheckCircle2 className="w-5 h-5" />
          Tersimpan!{xpGained > 0 ? ` +${xpGained} XP` : ""}
        </div>
      )}

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/20 hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {saving ? (
          <>
            <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            Menyimpan...
          </>
        ) : (
          <>
            <Save className="w-5 h-5" />
            Simpan Checklist Hari Ini
          </>
        )}
      </button>
    </div>
  );
};


