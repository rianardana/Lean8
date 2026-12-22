"use client";

import React from "react";
import { LayoutDashboard, Trophy, Dumbbell, Scale, MoreHorizontal, BookOpen } from "lucide-react";

export type SectionType = "home" | "growth" | "activity" | "progress" | "learn";

interface NavbarProps {
  section: SectionType;
  setSection: (section: SectionType) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenMore: () => void;
  onCloseMore: () => void;
  isMoreOpen: boolean;
}

export const SECTIONS = [
  { id: "home", label: "Beranda", icon: LayoutDashboard },
  { id: "growth", label: "Pertumbuhan", icon: Trophy },
  { id: "activity", label: "Aktivitas", icon: Dumbbell },
  { id: "progress", label: "Progres", icon: Scale },
  { id: "learn", label: "Pelajari", icon: BookOpen },
] as const;

const ACTIVITY_SUBMENU = [
  { id: "fast", label: "Puasa", svg: <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 20v-8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" /><line x1="7" y1="8" x2="7" y2="20" /><line x1="10" y1="12" x2="10" y2="20" /><line x1="13" y1="16" x2="13" y2="20" /></svg> },
  { id: "workout", label: "Workout", svg: <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="16" y1="20" x2="16" y2="4" /><line x1="10" y1="20" x2="10" y2="14" /><line x1="4" y1="20" x2="4" y2="16" /><path d="M9 12h2l3 3 4-4" /><path d="M20 10l-2 2" /></svg> },
  { id: "nutrition", label: "Nutrisi", svg: <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 3h1a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3V7a4 4 0 0 1 4-4z" /><circle cx="12" cy="13" r="3" /></svg> },
  { id: "mealprep", label: "Meal Prep", svg: <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 21v-1a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v1" /><circle cx="12" cy="7" r="4" /></svg> },
  { id: "fastReport", label: "Laporan Puasa", svg: <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg> },
] as const;

const PROGRESS_SUBMENU = [
  { id: "progress", label: "Berat", svg: <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="16" y1="4" x2="20" y2="8" /><line x1="12" y1="12" x2="16" y2="8" /><line x1="12" y1="12" x2="8" y2="8" /><line x1="12" y1="12" x2="12" y2="20" /></svg> },
  { id: "bmi", label: "BMI", svg: <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="16" y1="4" x2="20" y2="8" /><line x1="12" y1="12" x2="16" y2="8" /><line x1="12" y1="12" x2="8" y2="8" /><line x1="12" y1="12" x2="12" y2="20" /></svg> },
] as const;

const SUBMENU_BUTTON = "flex flex-col items-center justify-center gap-2.5 py-8 rounded-3xl border transition-all duration-200 border-[var(--lean-border)] text-[var(--lean-text-muted)] hover:border-emerald-500/40 hover:text-emerald-400 hover:shadow-md hover:bg-[var(--lean-surface-lift)] min-h-[120px]";
const SUBMENU_BUTTON_ACTIVE = "bg-emerald-500/10 border-emerald-500/40 text-emerald-400 shadow-sm shadow-emerald-500/20";

export const Navbar: React.FC<NavbarProps> = ({ section, setSection, activeTab, setActiveTab, onOpenMore, onCloseMore, isMoreOpen }) => {
  const moreSections = ["activity", "progress"];

  const subTabs = section === "activity" ? ACTIVITY_SUBMENU : section === "progress" ? PROGRESS_SUBMENU : [];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[var(--lean-bg)]/95 backdrop-blur-xl border-t border-[var(--lean-border)] safe-area-pb">
      <div className="max-w-4xl mx-auto flex items-stretch justify-around px-1 py-1.5">
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          const isActive = section === s.id;
          return (
            <button
              key={s.id}
              onClick={() => {
                setSection(s.id);
                onCloseMore();
              }}
              className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 py-1.5 rounded-xl transition-all duration-200 ${
                isActive ? "text-emerald-400" : "text-[var(--lean-text-muted)] hover:text-[var(--lean-text-muted)]"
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
          className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 py-1.5 rounded-xl transition-all duration-200 ${moreSections.includes(section) ? "text-emerald-400" : "text-[var(--lean-text-muted)] hover:text-[var(--lean-text-muted)]"}`}
        >
          {moreSections.includes(section) && (
            <span className="absolute top-0 w-7 h-0.5 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full" />
          )}
          <MoreHorizontal className={`w-5 h-5 transition-transform ${moreSections.includes(section) ? "scale-110" : ""}`} strokeWidth={moreSections.includes(section) ? 2.5 : 2} />
          <span className={`text-[10px] font-medium leading-none ${moreSections.includes(section) ? "text-emerald-400" : ""}`}>Lainnya</span>
        </button>
      </div>

      {isMoreOpen && moreSections.includes(section) && subTabs.length > 0 && (
        <div className="max-w-4xl mx-auto px-2 mt-2 space-y-1">
          <div className="grid grid-cols-2 gap-3">
            {subTabs.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    onCloseMore();
                  }}
                  className={`${SUBMENU_BUTTON} ${isActive ? SUBMENU_BUTTON_ACTIVE : ""}`}
                >
                  {item.svg}
                  <span className={`text-sm font-semibold leading-tight ${isActive ? "text-emerald-400" : ""}`}>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
};
