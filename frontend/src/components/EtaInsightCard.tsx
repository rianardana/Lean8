"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { wibDate } from "@/lib/time";
import { TrendingUp } from "lucide-react";

const KEY = "lean8_eta_insight";

export const EtaInsightCard: React.FC = () => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const today = wibDate();
    const loadInsight = async () => {
      let cachedInsight: string | null = null;
      try {
        const cached = localStorage.getItem(KEY);
        if (cached) {
          const p = JSON.parse(cached);
          if (p.date === today && typeof p.insight === "string") {
            cachedInsight = p.insight;
          }
        }
      } catch { /* abaikan cache rusak */ }

      if (cachedInsight) {
        if (!mounted) return;
        setInsight(cachedInsight);
        setLoading(false);
        return;
      }

      try {
        const d = await api.getEtaInsight();
        if (!mounted) return;
        setInsight(d.insight);
        localStorage.setItem(KEY, JSON.stringify({ date: d.date, insight: d.insight }));
      } catch {
        if (mounted) setInsight(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadInsight();
    return () => { mounted = false; };
  }, []);

  if (loading || !insight) return null;

  return (
    <div className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-3xl p-6 space-y-3 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-mono text-teal-400 uppercase tracking-wider">Analisa AI</span>
            <h3 className="text-lg font-bold text-[var(--lean-text)]">Prediksi Capai Target</h3>
          </div>
        </div>
        <span className="text-[10px] text-[var(--lean-text-muted)] font-mono">diperbarui harian</span>
      </div>
      <p className="text-sm text-[var(--lean-text-muted)] leading-relaxed">{insight}</p>
    </div>
  );
};


