"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { LEARNING_MODULES, findModuleById } from "@/data/learn";
import { LearningModule, LearningProgressData } from "@/types";
import { LessonCard } from "@/components/LessonCard";
import { BookOpen, Play } from "lucide-react";

interface LearningViewProps {
  onLessonClick?: (moduleId: string, lessonId: string) => void;
}

export const LearningView: React.FC<LearningViewProps> = ({ onLessonClick }) => {
  const [progress, setProgress] = useState<LearningProgressData[]>([]);
  const [loading, setLoading] = useState(true);
  const [featuredModule] = useState<LearningModule | undefined>(findModuleById("mengenal-lemak"));

  useEffect(() => {
    let mounted = true;
    api.getLearnProgress().then((data) => {
      if (mounted) {
        setProgress(data.progress);
        setLoading(false);
      }
    }).catch(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const totalLessons = LEARNING_MODULES.reduce((sum, m) => sum + m.lessons.length, 0);
  const completedLessons = progress.filter((p) => p.completed).length;
  const pct = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);

  const featuredLesson = featuredModule?.lessons[0];

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[var(--lean-text)] leading-tight">Kenali Tubuhmu</h2>
            <p className="text-xs text-[var(--lean-text-muted)] leading-relaxed">
              Memahami apa yang terjadi di dalam tubuh dan bagaimana kebiasaan sehari-hari memengaruhinya.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-[var(--lean-border)]/50">
          <span className="text-xs font-mono text-[var(--lean-text-muted)] uppercase tracking-wider">
            Konsistensi di atas kesempurnaan
          </span>
          <div className="flex items-center gap-1 text-[11px] font-mono text-[var(--lean-text-muted)]">
            {completedLessons} / {totalLessons} selesai
          </div>
        </div>
        <div className="w-full h-2 bg-[var(--lean-border)] rounded-full overflow-hidden p-0.5">
          <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Featured topic */}
      {featuredModule && featuredLesson && (
        <section className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${featuredModule.color.replace("bg-", "bg-").replace("/10", "/20")}`}>
                {featuredModule.emoji} {featuredModule.title}
              </span>
            </div>
            <button
              onClick={() => {}}
              className="flex items-center gap-1 text-xs font-semibold text-emerald-400"
              disabled
            >
              <Play className="w-3 h-3" /> Mulai dari awal
            </button>
          </div>
          <h3 className="text-lg font-bold text-[var(--lean-text)]">{featuredLesson.title}</h3>
          <p className="text-sm text-[var(--lean-text-muted)] leading-relaxed">
            Pelajari apa itu lemak tubuh, mengapa tubuh menyimpan lemak, dan apa peran lemak dalam kesehatan Anda.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {featuredModule.lessons.slice(0, 3).map((lesson) => {
              const p = progress.find((x) => x.lessonId === lesson.id);
              return (
                <LessonCard
                  key={lesson.id}
                  lesson={lesson}
                  progress={p}
                  onClick={() => onLessonClick?.(featuredModule.id, lesson.id)}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="space-y-4">
        <h3 className="text-xs font-mono text-[var(--lean-text-muted)] uppercase tracking-wider">Kategori pembelajaran</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {LEARNING_MODULES.map((module) => {
            const isComingSoon = module.isComingSoon;
            const moduleProgress = module.lessons.map((l) => progress.find((p) => p.lessonId === l.id));
            const modCompleted = moduleProgress.filter((p) => p?.completed).length;
            const modPct = module.lessons.length === 0 ? 0 : Math.round((modCompleted / module.lessons.length) * 100);
            return (
              <button
                key={module.id}
                disabled={isComingSoon || module.lessons.length === 0}
                onClick={() => {
                  if (!isComingSoon && module.lessons.length > 0) {
                    onLessonClick?.(module.id, module.lessons[0].id);
                  }
                }}
                className={`group flex flex-col gap-3 rounded-3xl border p-5 transition-all duration-200 cursor-pointer ${
                  isComingSoon || module.lessons.length === 0
                    ? "bg-[var(--lean-surface)]/30 border-[var(--lean-border)]/50 text-[var(--lean-text-muted)] opacity-70"
                    : "bg-[var(--lean-surface)] border-[var(--lean-border)] hover:border-emerald-500/50 hover:shadow-md"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-9 h-9 rounded-2xl flex items-center justify-center ${module.color}`}>
                    {module.emoji}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--lean-text-muted)] group-hover:text-emerald-400 transition-colors">
                    {isComingSoon ? "Segera" : module.title}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed line-clamp-2 text-[var(--lean-text-muted)]">{module.subtitle}</p>
                <div className="mt-auto pt-2 border-t border-[var(--lean-border)]/30">
                  <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                    <span>{modCompleted} / {module.lessons.length}</span>
                    <span>{modPct}%</span>
                  </div>
                  <div className="w-full h-1 bg-[var(--lean-border)] rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${modPct}%` }} />
                  </div>
                </div>
                {isComingSoon && (
                  <p className="mt-2 text-[10px] font-semibold text-emerald-400">Konten sedang disiapkan</p>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Recently accessed */}
      {featuredModule && (
        <section className="space-y-3">
          <h3 className="text-xs font-mono text-[var(--lean-text-muted)] uppercase tracking-wider">Pelajaran terbaru</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {featuredModule.lessons.map((lesson) => {
              const p = progress.find((x) => x.lessonId === lesson.id);
              return (
                <LessonCard
                  key={lesson.id}
                  lesson={lesson}
                  progress={p}
                  onClick={() => onLessonClick?.(featuredModule.id, lesson.id)}
                />
              );
            })}
          </div>
        </section>
      )}

      {loading && (
        <div className="h-64 flex items-center justify-center animate-pulse rounded-3xl border border-[var(--lean-border)] bg-[var(--lean-surface)]">
          <span className="text-[var(--lean-text-muted)]">Memuat progres pembelajaran...</span>
        </div>
      )}
    </div>
  );
};
