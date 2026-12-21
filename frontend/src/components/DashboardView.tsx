"use client";

import React from "react";
import { DashboardData } from "@/types";
import { Scale } from "lucide-react";

interface DashboardViewProps {
  data: DashboardData;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ data }) => {
  const isBulk = data.goal === "bulk";
  const deltaFromStart = data.currentWeight - data.startingWeight;
  const remainingWeight = Math.abs(data.currentWeight - data.targetWeight);

  return (
    <section className="bg-[#131a23] border border-[#232e3a] rounded-3xl p-5 sm:p-6 space-y-4 animate-fade-in" aria-labelledby="weight-title">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Indikator Pendukung</span>
          <h3 id="weight-title" className="text-base font-bold text-slate-200">Berat Badan</h3>
        </div>
        <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
          <Scale className="w-4 h-4" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="bg-[#0b1016]/50 rounded-2xl p-3 space-y-1">
          <span className="text-[10px] text-slate-500">Sekarang</span>
          <p className="text-xl font-black text-slate-200">
            {data.currentWeight.toFixed(1)}<span className="text-xs font-semibold text-slate-500"> kg</span>
          </p>
        </div>
        <div className="bg-[#0b1016]/50 rounded-2xl p-3 space-y-1">
          <span className="text-[10px] text-slate-500">{isBulk ? "Target Bulk" : "Target Lean"}</span>
          <p className="text-xl font-black text-slate-200">
            {data.targetWeight.toFixed(1)}<span className="text-xs font-semibold text-slate-500"> kg</span>
          </p>
        </div>
        <div className="bg-[#0b1016]/50 rounded-2xl p-3 space-y-1">
          <span className="text-[10px] text-slate-500">{isBulk ? "Naik" : "Turun"}</span>
          <p className="text-xl font-black text-emerald-400">
            {deltaFromStart >= 0 ? "+" : "-"}{Math.abs(deltaFromStart).toFixed(1)}<span className="text-xs font-semibold text-slate-500"> kg</span>
          </p>
        </div>
      </div>

      <div className="space-y-1 pt-1">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500">
          <span>{data.startingWeight}kg → {data.targetWeight}kg · sisa {remainingWeight.toFixed(1)} kg</span>
          <span className="text-emerald-400 font-mono">{data.progressPercentage.toFixed(1)}%</span>
        </div>
        <div className="w-full h-2 bg-[#232e3a] rounded-full overflow-hidden p-0.5 border border-transparent">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 rounded-full transition-all duration-700 ease-out shadow-sm shadow-emerald-500/40"
            style={{ width: `${Math.min(100, Math.max(5, data.progressPercentage))}%` }}
          />
        </div>
        <p className="text-[10px] text-slate-500 font-mono">
          Ukuran tubuh adalah indikator pendukung, bukan penilaian harian.
        </p>
      </div>
    </section>
  );
};
