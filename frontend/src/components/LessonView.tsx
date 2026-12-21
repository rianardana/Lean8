"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import {
  findLessonById,
  getOrderedLessons,
  getNextLessonId,
  getPrevLessonId,
  isLastLesson,
} from "@/data/learn";
import { LearningVisual } from "@/components/LearningVisual";
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

interface LessonViewProps {
  moduleId: string;
  lessonId: string;
  onClose?: () => void;
  onLessonCompleted?: () => void;
  onNextLesson?: (nextLessonId: string) => void;
  onPrevLesson?: (prevLessonId: string) => void;
}

export const LessonView: React.FC<LessonViewProps> = ({ moduleId, lessonId, onClose, onLessonCompleted, onNextLesson, onPrevLesson }) => {
  const router = useRouter();
  const lessons = getOrderedLessons(moduleId);
  const lesson = findLessonById(moduleId, lessonId);
  const nextLessonId = getNextLessonId(moduleId, lessonId);
  const prevLessonId = getPrevLessonId(moduleId, lessonId);
  const isLast = isLastLesson(moduleId, lessonId);

  const [completed, setCompleted] = useState(false);
  const [xpGained, setXpGained] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [engagedSections, setEngagedSections] = useState<Set<string>>(new Set());
  const [answeredReflect, setAnsweredReflect] = useState<Set<string>>(new Set());
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    api.getLearnProgress().then((data) => {
      if (mounted) {
        const p = data.progress.find((x) => x.lessonId === lessonId);
        if (p?.completed) {
          setCompleted(true);
          setXpGained(p.xpGained ?? 0);
        }
        setLoading(false);
      }
    }).catch(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [lessonId]);

  const allSectionsEngaged = lesson ? lesson.sections.every((s) => engagedSections.has(s.id)) : false;
  const canAdvance = allSectionsEngaged || (lesson?.sections.length ?? 0) === 0;

  const handleSectionEngage = useCallback((id: string) => {
    setEngagedSections((prev) => new Set([...prev, id]));
  }, []);

  const handleReflectAnswer = useCallback((sectionId: string) => {
    setAnsweredReflect((prev) => new Set([...prev, sectionId]));
    setEngagedSections((prev) => new Set([...prev, sectionId]));
  }, []);

  const handleAdvance = async () => {
    if (!lesson || saving) return;
    if (!canAdvance) return;

    // Mark current lesson complete
    setSaving(true);
    try {
      const res = await api.markLessonComplete(lessonId, lesson.xpReward);
      setCompleted(true);
      setXpGained(res.xpGained ?? lesson.xpReward);
      onLessonCompleted?.();

      if (nextLessonId && onNextLesson) {
        setCompleted(false);
        setEngagedSections(new Set());
        setAnsweredReflect(new Set());
        setActiveHotspot(null);
        onNextLesson(nextLessonId);
      }
    } catch { /* handled */ } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    if (prevLessonId && onPrevLesson) {
      onPrevLesson(prevLessonId);
    } else {
      onClose?.() ?? router.back();
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center animate-pulse rounded-3xl border border-[var(--lean-border)] bg-[var(--lean-surface)]">
        <span className="text-[var(--lean-text-muted)]">Memuat pelajaran...</span>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-6">
        <h3 className="text-[var(--lean-text)] font-semibold">Pelajaran tidak ditemukan</h3>
        <button
          onClick={() => onClose?.() ?? router.back()}
          className="mt-4 text-xs font-semibold text-emerald-400"
        >
          Kembali
        </button>
      </div>
    );
  }

  if (completed && !nextLessonId) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
          <Sparkles className="w-4 h-4" />
          +{xpGained} XP
        </div>
        <h3 className="text-lg font-bold text-[var(--lean-text)]">Modul selesai!</h3>
        <p className="text-sm text-[var(--lean-text-muted)] leading-relaxed max-w-xs">
          Semua pelajaran dalam modul ini telah selesai.
        </p>
        <button
          onClick={() => onClose?.() ?? router.back()}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 hover:opacity-95 transition"
        >
          Kembali ke Pembelajaran
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col space-y-4 max-w-2xl mx-auto">
      {/* Header */}
      <div className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={handleBack}
              disabled={!prevLessonId}
              className={`flex items-center gap-1 text-xs font-semibold py-1 px-3 rounded-xl transition-colors ${
                !prevLessonId
                  ? "bg-[var(--lean-surface)] border-[var(--lean-border)] text-[var(--lean-text-muted)] cursor-not-allowed"
                  : "bg-[var(--lean-surface)] border-[var(--lean-border)] text-[var(--lean-text)] hover:border-emerald-500/50"
              }`}
            >
              <ArrowLeft className="w-3 h-3" /> Sebelumnya
            </button>
            {nextLessonId && (
              <span className="text-[10px] font-bold text-[var(--lean-text-muted)] uppercase tracking-wider px-2 py-1 rounded border border-[var(--lean-border)]">
                Pelajaran {lessons.findIndex((l) => l.id === lessonId) + 1} / {lessons.length}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20">
            +{lesson.xpReward} XP
          </span>
        </div>
        <h2 className="text-lg font-bold text-[var(--lean-text)] leading-snug">{lesson.title}</h2>
        <p className="text-[11px] font-mono text-[var(--lean-text-muted)] uppercase tracking-wider">
          {lesson.sections.length} bagian
        </p>
      </div>

      {/* All sections of this lesson */}
      <div className="space-y-5 animate-fade-in">
        {lesson.sections.map((section) => {
          const done = engagedSections.has(section.id);
          switch (section.type) {
            case "text":
              return (
                <div key={section.id} className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-2xl p-5 sm:p-6 space-y-3">
                  {section.title && (
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                      <h4 className="text-sm font-semibold text-[var(--lean-text)]">{section.title}</h4>
                    </div>
                  )}
                  <p className="text-sm text-[var(--lean-text)] leading-relaxed">{section.content}</p>
                  <button
                    onClick={() => handleSectionEngage(section.id)}
                    disabled={done}
                    className={`mt-2 flex items-center gap-1 text-xs font-semibold transition-colors ${
                      done ? "text-emerald-400" : "text-[var(--lean-text-muted)] hover:text-emerald-400"
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-3 h-3" /> : ""} Selesai membaca
                  </button>
                </div>
              );
            case "visual":
              return (
                <div key={section.id} className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-2xl p-5 sm:p-6 space-y-4">
                  {section.title && (
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                      <h4 className="text-sm font-semibold text-[var(--lean-text)]">{section.title}</h4>
                    </div>
                  )}
                  {section.visual && (
                    <div className="w-full max-w-md mx-auto">
                      <LearningVisual visual={section.visual} />
                    </div>
                  )}
                  <button
                    onClick={() => handleSectionEngage(section.id)}
                    disabled={done}
                    className={`flex items-center gap-1 text-xs font-semibold transition-colors ${
                      done ? "text-emerald-400" : "text-[var(--lean-text-muted)] hover:text-emerald-400"
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-3 h-3" /> : ""} Telah melihat ilustrasi
                  </button>
                </div>
              );
            case "explore": {
              const hotspot = section.hotspots ?? [];
              return (
                <div key={section.id} className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                    <h4 className="text-sm font-semibold text-[var(--lean-text)]">{section.title ?? "Jelajahi ilustrasi"}</h4>
                  </div>
                  <p className="text-sm text-[var(--lean-text-muted)] leading-relaxed text-center">
                    Klik titik pada ilustrasi untuk mengetahui detail lebih lanjut.
                  </p>
                  {section.visual && (
                    <div className="relative w-full max-w-md mx-auto group">
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        {hotspot.map((h) => {
                          const top = `top-[${h.y}%]`;
                          const left = `left-[${h.x}%]`;
                          const base = `absolute ${top} ${left} transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 transition-all duration-200`;
                          const isActive = activeHotspot === h.id;
                          const hotspotClass = isActive
                            ? `${base} bg-emerald-400 border-emerald-500/80 shadow-[0_0_10px_rgba(16,185,129,0.6)] scale-125`
                            : `${base} bg-[var(--lean-text)] border-[var(--lean-border)] hover:scale-125 hover:border-emerald-500/50`;
                          return (
                            <button
                              key={h.id}
                              onClick={() => setActiveHotspot(h.id)}
                              className={hotspotClass}
                              aria-label={h.label}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {activeHotspot && (
                    <div className="bg-[var(--lean-surface-lift)] border border-[var(--lean-border)] rounded-xl p-4 space-y-2 animate-fade-in">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                        <span className="text-xs font-semibold text-[var(--lean-text)] uppercase tracking-wider">
                          {hotspot.find((h) => h.id === activeHotspot)?.label ?? ""}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--lean-text)] leading-relaxed">
                        {hotspot.find((h) => h.id === activeHotspot)?.content ?? ""}
                      </p>
                      <button
                        onClick={() => setActiveHotspot(null)}
                        className="text-[10px] font-semibold text-[var(--lean-text-muted)] hover:text-emerald-400 transition-colors"
                      >
                        Tutup
                      </button>
                    </div>
                  )}
                  <button
                    onClick={() => handleSectionEngage(section.id)}
                    disabled={done || hotspot.length === 0}
                    className={`mt-2 flex items-center gap-1 text-xs font-semibold transition-colors ${
                      done ? "text-emerald-400" : "text-[var(--lean-text-muted)] hover:text-emerald-400"
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-3 h-3" /> : ""} Telah menjelajahi
                  </button>
                </div>
              );
            }
            case "reflect": {
              const answered = answeredReflect.has(section.id);
              return (
                <div key={section.id} className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                    <h4 className="text-sm font-semibold text-[var(--lean-text)]">{section.title ?? "Refleksi singkat"}</h4>
                  </div>
                  <p className="text-sm text-[var(--lean-text)] leading-relaxed">{section.question}</p>
                  <div className="space-y-2">
                    {(section.options ?? []).map((opt) => {
                      const selected = answeredReflect.has(section.id);
                      return (
                        <button
                          key={opt}
                          onClick={() => handleReflectAnswer(section.id)}
                          disabled={selected || saving}
                          className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                            selected
                              ? opt === (section.answer ?? "")
                                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                : "bg-[var(--lean-surface)] border-[var(--lean-border)]/50 text-[var(--lean-text-muted)] opacity-60"
                              : "bg-[var(--lean-surface)] border-[var(--lean-border)] text-[var(--lean-text-muted)] hover:border-emerald-500/50 hover:text-[var(--lean-text)]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answered && section.answer && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 space-y-2">
                      <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                        <Sparkles className="w-3 h-3" />
                        Jawaban
                      </div>
                      <p className="text-sm text-[var(--lean-text)]">{section.answer}</p>
                    </div>
                  )}
                  <button
                    onClick={() => {
                      if (!answered && (section.options ?? []).length > 0) return;
                      handleSectionEngage(section.id);
                    }}
                    disabled={!answered || done}
                    className={`mt-2 flex items-center gap-1 text-xs font-semibold transition-colors ${
                      done ? "text-emerald-400" : "text-[var(--lean-text-muted)] hover:text-emerald-400"
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-3 h-3" /> : ""} Telah merefleksi
                  </button>
                </div>
              );
            }
            default:
              return null;
          }
        })}
      </div>

      {/* Bottom navigation */}
      <div className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-3xl p-5 sm:p-6">
            {isLast ? (
              <button
                onClick={handleAdvance}
                disabled={!canAdvance || saving}
                className={`w-full py-4 rounded-2xl font-bold text-sm shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 ${
                  canAdvance && !saving
                    ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-emerald-500/20 hover:opacity-95 active:scale-[0.98]"
                    : "bg-[var(--lean-surface)] border-[var(--lean-border)] text-[var(--lean-text-muted)]"
                }`}
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    Menyimpan...
                  </>
                ) : !canAdvance ? (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Selesaikan semua bagian terlebih dahulu
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Selesaikan Modul
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleAdvance}
                disabled={!canAdvance || saving}
                className={`w-full py-4 rounded-2xl font-bold text-sm shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 ${
                  canAdvance && !saving
                    ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-emerald-500/20 hover:opacity-95 active:scale-[0.98]"
                    : "bg-[var(--lean-surface)] border-[var(--lean-border)] text-[var(--lean-text-muted)]"
                }`}
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    Memuat...
                  </>
                ) : !canAdvance ? (
                  <>
                    <ArrowRight className="w-3 h-3" />
                    Next
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-3 h-3" />
                    Next
                  </>
                )}
              </button>
            )}
        <p className="mt-2 text-[10px] text-center text-[var(--lean-text-muted)]">
          Hadiah +{lesson.xpReward} XP setelah menyelesaikan pelajaran ini.
        </p>
      </div>
    </div>
  );
};
