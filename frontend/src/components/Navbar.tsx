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
}

export const SECTIONS = [
  { id: "home", label: "Beranda", icon: LayoutDashboard },
  { id: "growth", label: "Pertumbuhan", icon: Trophy },
  { id: "activity", label: "Aktivitas", icon: Dumbbell },
  { id: "progress", label: "Progres", icon: Scale },
  { id: "learn", label: "Pelajari", icon: BookOpen },
] as const;

export const Navbar: React.FC<NavbarProps> = ({ section, setSection, activeTab, setActiveTab, onOpenMore, onCloseMore }) => {
  const moreSections = ["activity", "progress"];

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
    </nav>
  );
};


