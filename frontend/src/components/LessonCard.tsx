"use client";

import React from "react";
import { LearningLesson, LearningProgressData } from "@/types";
import { CheckCircle2, Clock } from "lucide-react";

interface LessonCardProps {
  lesson: LearningLesson;
  progress?: LearningProgressData;
  onClick?: () => void;
  className?: string;
}

export const LessonCard: React.FC<LessonCardProps> = ({ lesson, progress, onClick, className }) => {
  const completed = progress?.completed ?? false;
  return (
    <button
      onClick={onClick}
      disabled={!completed && false}
      className={`flex flex-col gap-3 rounded-3xl border p-5 transition-all duration-200 ${
        completed
          ? "bg-emerald-500/10 border-emerald-500/20"
          : "bg-[var(--lean-surface)] border-[var(--lean-border)] hover:border-emerald-500/50 hover:shadow-md"
      } ${className ?? ""}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl flex items-center justify-center bg-[var(--lean-border)] text-[var(--lean-text-muted)] text-xs font-medium">
            {lesson.order}
          </span>
          <h4 className="text-sm font-semibold text-[var(--lean-text)] leading-snug">{lesson.title}</h4>
        </div>
        {completed ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
        ) : (
          <Clock className="w-5 h-5 text-[var(--lean-text-muted)]" />
        )}
      </div>
      <p className="text-[11px] font-mono text-[var(--lean-text-muted)] leading-relaxed flex-1">
        Selesaikan pelajaran untuk mengetahui lebih dalam tentang tubuh Anda. Hadiah +{lesson.xpReward} XP.
      </p>
      <div className="mt-auto pt-3 border-t border-[var(--lean-border)]/50 flex items-center justify-between">
        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
          {completed ? "Selesai" : "Mulai pelajaran"}
        </span>
        <span className="text-[10px] font-mono text-[var(--lean-text-muted)]">+{lesson.xpReward} XP</span>
      </div>
    </button>
  );
};
