"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { wibDate } from "@/lib/time";
import { Sparkles, Moon } from "lucide-react";

export const ProactiveCoachCard: React.FC = () => {
  const [tips, setTips] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState<'coach' | 'recovery'>('coach');

  useEffect(() => {
    let mounted = true;
    const today = wibDate();
    (async () => {
      try {
        const [daily, meals, workouts, logs7] = await Promise.all([
          api.getDaily(today).catch(() => null),
          api.getMeals(today).catch(() => []),
          api.getWorkouts(today).catch(() => []),
          api.getStats().catch(() => ({ streak: 0, days: [] })),
        ]);
        const out: string[] = [];
        const isRestDay = daily && !daily.workout && workouts.length === 0;
        const protein = meals.reduce((s, m) => s + (m.protein || 0), 0);

        // Recovery / rest-day messaging
        if (isRestDay) {
          const consecutiveRest = (logs7.days || []).slice(0, 3).filter((d) => d.count === 0).length;
          if (consecutiveRest >= 2) {
            out.push(`Hari ini hari istirahat yang baik — biarkan tubuh pulih. Coba stretching ringan atau jalan 10 menit kalau rasakan gerak.`);
            setType('recovery');
          } else {
            out.push(`Hari istirahat adalah bagian dari progres, bukan kelemahan. Pulihkan energi untuk besok.`);
            setType('recovery');
          }
        } else {
          if (protein > 0) out.push(`Asupan protein hari ini ${Math.round(protein)}g — teruskan.`);
          const completed = daily ? [daily.workout, daily.ifCompleted, daily.proteinCompleted, daily.waterCompleted, daily.sleepCompleted, daily.noSnack].filter(Boolean).length : 0;
          if (completed > 0) out.push(`${completed} kebiasaan sudah kamu lakukan hari ini. Hebat!`);
          if (workouts && workouts.length > 0) out.push(`Gerak hari ini: ${workouts.length} sesi latihan tercatat.`);
          setType('coach');
        }

        if (out.length === 0) out.push("Mulai kecil dari satu kebiasaan yang rasakan ringan. Kamu menentukan kecepatan sendiri.");

        if (mounted) setTips(out);
      } catch {
        if (mounted) setTips(["Langkah kecil hari ini sudah cukup."]);
        if (mounted) setType('coach');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  if (loading || tips.length === 0) return null;

  const Icon = type === 'recovery' ? Moon : Sparkles;
  const accent = type === 'recovery' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';

  return (
    <div className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-3xl p-5 space-y-2">
      <div className="flex items-center gap-2">
        <Icon className={`w-4 h-4 ${accent.split(' ')[0]}`} />
        <span className={`text-xs font-mono uppercase tracking-wider ${accent.split(' ').filter(c => c.startsWith('text-')).join(' ')}`}>
          {type === 'recovery' ? 'Recovery' : 'AI Coach'}
        </span>
      </div>
      <p className="text-sm text-[var(--lean-text)]">{tips[0]}</p>
    </div>
  );
};


