"use client";

import React from "react";
import { LayoutDashboard, Trophy, Dumbbell, Scale, Settings, MoreHorizontal } from "lucide-react";

export type SectionType = "home" | "growth" | "activity" | "progress";

interface NavbarProps {
  section: SectionType;
  setSection: (section: SectionType) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenMore: () => void;
}

export const SECTIONS = [
  { id: "home", label: "Beranda", icon: LayoutDashboard },
  { id: "growth", label: "Pertumbuhan", icon: Trophy },
  { id: "activity", label: "Aktivitas", icon: Dumbbell },
  { id: "progress", label: "Progres", icon: Scale },
] as const;

export const SECONDARY_TABS = [
  { id: "settings", label: "Setting", icon: Settings },
] as const;

const ACTIVITY_TABS = [
  { id: "fast", label: "Puasa", icon: Dumbbell },
  { id: "workout", label: "Workout", icon: Dumbbell },
  { id: "nutrition", label: "Nutrisi", icon: LayoutDashboard },
  { id: "mealprep", label: "Meal Prep", icon: LayoutDashboard },
  { id: "fastReport", label: "Laporan Puasa", icon: LayoutDashboard },
] as const;

const PROGRESS_TABS = [
  { id: "progress", label: "Berat", icon: Scale },
  { id: "bmi", label: "BMI", icon: Scale },
] as const;

export const Navbar: React.FC<NavbarProps> = ({ section, setSection, activeTab, setActiveTab, onOpenMore }) => {
  const moreSections = ["activity", "progress"];

  const subTabs = section === "activity" ? ACTIVITY_TABS : section === "progress" ? PROGRESS_TABS : [];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0b1016]/95 backdrop-blur-xl border-t border-[#232e3a] safe-area-pb">
      <div className="max-w-4xl mx-auto flex items-stretch justify-around px-1 py-1.5">
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          const isActive = section === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 py-1.5 rounded-xl transition-all duration-200 ${
                isActive ? "text-emerald-400" : "text-slate-500 hover:text-slate-400"
              }`}
            >
              {isActive && (
                <span className="absolute top-0 w-7 h-0.5 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full" />
              )}
              <Icon className={`w-5 h-5 transition-transform ${isActive ? "scale-110" : ""}`} strokeWidth={isActive ? 2.5 : 2} />
              <span className={`text-[10px] font-medium leading-none ${isActive ? "text-emerald-400" : ""}`}>{s.label}</span>
            </button>
          );
        })}

        <button
          onClick={onOpenMore}
          className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 py-1.5 rounded-xl transition-all duration-200 ${moreSections.includes(section) ? "text-emerald-400" : "text-slate-500 hover:text-slate-400"}`}
        >
          {moreSections.includes(section) && (
            <span className="absolute top-0 w-7 h-0.5 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full" />
          )}
          <MoreHorizontal className={`w-5 h-5 transition-transform ${moreSections.includes(section) ? "scale-110" : ""}`} strokeWidth={moreSections.includes(section) ? 2.5 : 2} />
          <span className={`text-[10px] font-medium leading-none ${moreSections.includes(section) ? "text-emerald-400" : ""}`}>Lainnya</span>
        </button>
      </div>

      {moreSections.includes(section) && subTabs.length > 0 && (
        <div className="max-w-4xl mx-auto px-2 mt-1 space-y-0.5">
          {subTabs.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  isActive
                    ? "bg-[#131a23] text-emerald-400 border border-emerald-500/30"
                    : "text-slate-400 hover:text-slate-200 hover:bg-[#131a23]/50"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      )}
    </nav>
  );
};
