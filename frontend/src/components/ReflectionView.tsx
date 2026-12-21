"use client";

import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { wibDate } from "@/lib/time";
import { Heart, Sparkles, CheckCircle2, ArrowLeft } from "lucide-react";

interface ReflectionViewProps {
  onSaved?: () => void;
}

const QUESTIONS = [
  {
    key: "mood",
    label: "Mood hari ini",
    type: "emoji" as const,
    options: ["😊 Baik", "😐 Biasa", "😞 Lemah", "🔥 Semangat"],
  },
  {
    key: "energy",
    label: "Energi badan",
    type: "emoji" as const,
    options: ["⚡ Tinggi", "🔋 Cukup", "🪫 Rendah"],
  },
  {
    key: "win",
    label: "Kemenangan kecil hari ini",
    type: "text" as const,
    placeholder: "Contoh: Tidur tepat waktu, sarapan protein",
  },
  {
    key: "struggle",
    label: "Yang perlu perhatian besok",
    type: "text" as const,
    placeholder: "Opsional — contoh: Kurang air, telat makan",
  },
];

export const ReflectionView: React.FC<ReflectionViewProps> = ({ onSaved }) => {
  const today = wibDate();
  const [reflection, setReflection] = useState<{ id?: number; answers: Record<string, unknown> } | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api.getReflection(today).then((r) => {
      if (mounted) {
        setReflection(r);
        if (r?.answers) {
          const parsed: Record<string, string> = {};
          for (const q of QUESTIONS) {
            parsed[q.key] = String(r.answers[q.key] ?? "");
          }
          setAnswers(parsed);
        }
        setLoading(false);
      }
    }).catch(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [today]);

  const handleChange = (key: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const savePayload: Record<string, unknown> = {};
      for (const q of QUESTIONS) {
        const v = answers[q.key]?.trim();
        if (v) savePayload[q.key] = v;
      }
      const saved = await api.saveReflection(today, savePayload);
      setReflection(saved);
      setSaved(true);
      if (onSaved) onSaved();
    } catch { /* handled */ } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-40 animate-pulse rounded-3xl border border-[var(--lean-border)] bg-[var(--lean-surface)]" aria-label="Memuat refleksi" />;

  if (reflection && saved) {
    return (
      <section className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-3xl p-5 sm:p-6 space-y-3 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Refleksi Harian</span>
            <h3 className="text-base font-bold text-[var(--lean-text)]">Disimpan untuk hari ini</h3>
          </div>
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="space-y-2">
          {QUESTIONS.map((q) => {
            const v = answers[q.key] || String(reflection.answers[q.key] ?? "");
            if (!v) return null;
            return (
              <div key={q.key} className="flex items-start gap-2 px-3 py-2 rounded-xl bg-[var(--lean-surface)]/30 border border-[var(--lean-border)]/50 hover:border-[var(--lean-border)] transition-colors">
                <Heart className="w-4 h-4 shrink-0 text-emerald-500/50 mt-0.5" />
                <div className="flex-1">
                  <p className="text-[11px] font-semibold text-[var(--lean-text-muted)] uppercase tracking-wider">{q.label}</p>
                  <p className="text-sm text-[var(--lean-text)]">{v}</p>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-[11px] text-[var(--lean-text-muted)] text-center">Refleksi bersifat opsional dan hanya untuk kamu sendiri.</p>
      </section>
    );
  }

  return (
    <section className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-3xl p-5 sm:p-6 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Opsional &lt; 2 menit</span>
          <h3 className="text-base font-bold text-[var(--lean-text)]">Refleksi Hari Ini</h3>
          <p className="mt-1 text-xs text-[var(--lean-text-muted)]">Bersampaikan saja, tidak ada jawaban salah.</p>
        </div>
        <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
          <Sparkles className="w-4 h-4" />
        </div>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-3">
        {QUESTIONS.map((q) => (
          <div key={q.key} className="space-y-1">
            <label className="text-xs font-semibold text-[var(--lean-text-muted)]">{q.label}</label>
            {q.type === "emoji" ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {q.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleChange(q.key, opt)}
                    className={`w-full py-2.5 rounded-xl text-sm font-medium transition-colors border ${
                      answers[q.key] === opt
                        ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                        : "bg-[var(--lean-surface)] border-[var(--lean-border)] text-[var(--lean-text-muted)] hover:bg-[var(--lean-surface-lift)]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <textarea
                rows={2}
                value={answers[q.key] || ""}
                onChange={(e) => handleChange(q.key, e.target.value)}
                placeholder={q.placeholder}
                className="w-full bg-[var(--lean-surface)]/40 border border-[var(--lean-border)] rounded-xl px-3 py-2 text-sm text-[var(--lean-text)] focus:outline-none focus:border-emerald-500 placeholder:text-[var(--lean-text-muted)] resize-none"
              />
            )}
          </div>
        ))}
        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Simpan Refleksi
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => { setSaved(true); onSaved?.(); }}
          className="w-full py-3 rounded-2xl border border-[var(--lean-border)] text-[var(--lean-text-muted)] text-sm hover:border-[var(--lean-border)] hover:text-[var(--lean-text)] transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Lewati untuk hari ini
        </button>
        {saved && (
          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-emerald-400 text-sm text-center animate-fade-in">
            Disimpan! Refleksi akan membantu pola kebiasaan kamu menjadi lebih jelas.
          </div>
        )}
      </form>
    </section>
  );
};


