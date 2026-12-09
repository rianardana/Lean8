"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { wibDate } from "@/lib/time";
import { Sparkles } from "lucide-react";

export const ProactiveCoachCard: React.FC = () => {
  const [tips, setTips] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const today = wibDate();
    (async () => {
      try {
        const [daily, meals, workouts] = await Promise.all([
          api.getDaily(today).catch(() => null),
          api.getMeals(today).catch(() => []),
          api.getWorkouts(today).catch(() => []),
        ]);
        const out: string[] = [];
        const protein = meals.reduce((s, m) => s + (m.protein || 0), 0);
        if (protein < 20) out.push("Sarapanmu masih rendah protein.");
        if (!workouts || workouts.length === 0) out.push("Hari ini belum ada aktivitas tercatat.");
        if (daily && !daily.proteinCompleted) out.push("Target protein hari ini belum tercapai.");
        if (daily && !daily.waterCompleted) out.push("Hidrasi hari ini belum tercatat.");
        if (mounted) setTips(out);
      } catch {
        if (mounted) setTips([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  if (loading || tips.length === 0) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-2">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-emerald-600" />
        <span className="text-xs font-mono text-emerald-600 uppercase tracking-wider">AI Coach</span>
      </div>
      <p className="text-sm text-slate-700">{tips[0]}</p>
    </div>
  );
};
