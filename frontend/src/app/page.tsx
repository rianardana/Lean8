"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { DashboardView } from "@/components/DashboardView";
import { DailyCheckView } from "@/components/DailyCheckView";
import { CalorieTracker } from "@/components/CalorieTracker";
import { ProgressView } from "@/components/ProgressView";
import { AiReviewView } from "@/components/AiReviewView";
import { WorkoutView } from "@/components/WorkoutView";
import { MealPrepView } from "@/components/MealPrepView";
import { FastView } from "@/components/FastView";
import { FastReport } from "@/components/FastReport";
import { BmiVisual } from "@/components/BmiVisual";
import { ConsistencyCard } from "@/components/ConsistencyCard";
import { WeeklyRecap } from "@/components/WeeklyRecap";
import { WeeklyTargetCard } from "@/components/WeeklyTargetCard";
import { AchievementsView } from "@/components/AchievementsView";
import { EtaInsightCard } from "@/components/EtaInsightCard";
import { MotivationCard } from "@/components/MotivationCard";
import { ProactiveCoachCard } from "@/components/ProactiveCoachCard";
import { MilestoneToast } from "@/components/MilestoneToast";
import { QuestBoard } from "@/components/QuestBoard";
import { QuickDailyLogCard } from "@/components/QuickDailyLogCard";
import { ReflectionView } from "@/components/ReflectionView";
import { HabitHistoryView } from "@/components/HabitHistoryView";
import { WeightNudge } from "@/components/WeightNudge";
import { LearningView } from "@/components/LearningView";
import { LessonView } from "@/components/LessonView";
import { SettingsView } from "@/components/SettingsView";
import { maybeShowWeeklyReminder } from "@/lib/weekly-reminder";
import { ensurePushSubscription, pushSupported } from "@/lib/push";
import { DashboardData } from "@/types";
import { api } from "@/lib/api";
import { firebaseAuth } from "@/lib/firebase";
import { onAuthStateChanged, signOut, User as FirebaseUser } from "firebase/auth";
import Swal from "sweetalert2";
import { InstallPrompt } from "@/components/InstallPrompt";
import { OnboardingTour } from "@/components/OnboardingTour";
import { Sun, Moon, Dumbbell, Utensils } from "lucide-react";

type Section = "home" | "growth" | "activity" | "progress" | "learn";

const DEFAULT_TAB: Record<Section, string> = {
  home: "dashboard",
  growth: "prestasi",
  activity: "workout",
  progress: "progress",
  learn: "library",
};

export default function Home() {
  const router = useRouter();
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isPending, setIsPending] = useState(true);
  useEffect(() => {
    const unsub = onAuthStateChanged(firebaseAuth, (u) => {
      setFirebaseUser(u);
      setIsPending(false);
    });
    return () => unsub();
  }, []);

  const [section, setSection] = useState<Section>("home");
  const [activeTab, setActiveTab] = useState<string>(DEFAULT_TAB.home);
  const [dailyInitialDate, setDailyInitialDate] = useState<string | undefined>();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window === "undefined") return "dark";
    const stored = localStorage.getItem("leanmode_theme") as "dark" | "light" | null;
    const system = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    return stored ?? system;
  });

  useEffect(() => {
    if (isPending) return;
    if (!firebaseUser) router.push("/login");
  }, [isPending, firebaseUser, router]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light");
    }
    localStorage.setItem("leanmode_theme", theme);
  }, [theme]);
  const [showTour, setShowTour] = useState(() => {
    if (typeof window === "undefined") return false;
    const params = new URLSearchParams(window.location.search);
    const force = sessionStorage.getItem("leanmode_show_tour") === "1";
    if (force) { sessionStorage.removeItem("leanmode_show_tour"); return true; }
    return params.get("welcome") === "1" && localStorage.getItem("leanmode_tour_seen") !== "1";
  });
  const [coachOpen, setCoachOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
const moreSections = ["activity", "progress"];

  const [coachPos, setCoachPos] = useState<{ x: number; y: number } | null>(null);
  const coachDrag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const coachDragged = useRef(false);

  const openCoach = () => {
    if (coachDragged.current) { coachDragged.current = false; return; }
    setCoachOpen(true);
  };

  const onCoachDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    coachDrag.current = { sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onCoachMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = coachDrag.current;
    if (!d) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) d.moved = true;
    if (!d.moved) return;
    const size = 56;
    const x = Math.min(Math.max(0, d.ox + dx), window.innerWidth - size);
    const y = Math.min(Math.max(0, d.oy + dy), window.innerHeight - size);
    setCoachPos({ x, y });
  };

  const onCoachUp = () => {
    coachDragged.current = !!coachDrag.current?.moved;
    coachDrag.current = null;
  };

  const refreshDashboard = async () => {
    try {
      const data = await api.getDashboard();
      setDashboardData(data);
    } catch { /* handled */ }
  };

  const openDailyLog = (date: string) => {
    setDailyInitialDate(date);
    setSection("home");
    setActiveTab("daily");
  };

  const openLesson = (moduleId: string, lessonId: string) => {
    setActiveModuleId(moduleId);
    setActiveLessonId(lessonId);
    setSection("learn");
    setActiveTab("lesson");
  };

  const switchSection = (s: Section) => {
    setSection(s);
    setActiveTab(DEFAULT_TAB[s]);
    if (s === "home") setDailyInitialDate(undefined);
    if (s !== "learn") {
      setActiveModuleId(null);
      setActiveLessonId(null);
    }
  };

  useEffect(() => {
    if (!firebaseUser) return;
    let isMounted = true;
    if (pushSupported() && (typeof Notification !== "undefined" ? Notification.permission === "granted" : false)) {
      ensurePushSubscription().catch(() => {});
    }
    (async () => {
      try {
        const data = await api.getDashboard();
        if (isMounted) setDashboardData(data);
      } catch { /* handled */ }
      if (section === "home") {
        api.getWeeklyTarget().then(maybeShowWeeklyReminder).catch(() => {});
      }
    })();
    return () => { isMounted = false; };
  }, [section, firebaseUser]);

  useEffect(() => {
    if (isPending) return;
    if (!firebaseUser) router.push("/login");
  }, [isPending, firebaseUser, router]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light");
    }
    localStorage.setItem("leanmode_theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!window.matchMedia("(display-mode: standalone)").matches) return;
    history.pushState(null, "", location.href);
    let exitArmed = false;
    const onPop = () => {
      if (exitArmed) return;
      exitArmed = true;
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "info",
        title: "Tekan back sekali lagi untuk keluar",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      }).then(() => {
        exitArmed = false;
        history.pushState(null, "", location.href);
      });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const handleTourDone = () => {
    localStorage.setItem("leanmode_tour_seen", "1");
    setShowTour(false);
    router.replace("/");
  };

  const handleLogout = async () => {
    await signOut(firebaseAuth);
    router.push("/login");
    router.refresh();
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const user = firebaseUser;

  if (isPending) {
    return (
      <div className="min-h-screen bg-[var(--lean-bg)] flex items-center justify-center text-[var(--lean-text-muted)] text-sm animate-pulse">
        Memuat...
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[var(--lean-text)] flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-400" style={{ backgroundColor: "var(--lean-bg)", color: "var(--lean-text)" }}>
      <header className="sticky top-0 z-40 bg-[var(--lean-surface)]/90 backdrop-blur-xl border-b border-[var(--lean-border)] px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img src="/Logo_LeanMode.png" alt="Lean Mode Logo" className="h-8 w-8" />
            <div>
              <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent leading-tight">
                Lean Mode
              </h1>
              <p className="text-[9px] text-emerald-400 font-mono tracking-wider uppercase">Consistency Over Perfection</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">{user?.displayName ?? user?.email ?? "User"}</span>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full bg-[var(--lean-surface)] text-[var(--lean-text-muted)] border border-[var(--lean-border)] hover:bg-[var(--lean-surface-lift)] hover:text-[var(--lean-text)] transition"
              aria-label="Ganti tema"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--lean-surface)] text-[var(--lean-text-muted)] border border-[var(--lean-border)] hover:bg-[var(--lean-surface-lift)] hover:text-[var(--lean-text)] transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 pt-5 pb-24 sm:pb-28 space-y-6">
        {section === "home" && activeTab === "dashboard" && dashboardData && (
          <>
            <MotivationCard />
            <ProactiveCoachCard />
            <QuickDailyLogCard onSaved={refreshDashboard} onOpenDailyLog={openDailyLog} />
            <ReflectionView onSaved={refreshDashboard} />
            <DailyCheckView key={dailyInitialDate ?? "today"} initialDate={dailyInitialDate} onSaved={refreshDashboard} />
            <WeeklyTargetCard />
            <ConsistencyCard activeDays={dashboardData.activeDays} />
            <DashboardView data={dashboardData} />
            <WeightNudge onSaved={refreshDashboard} />
            <WeeklyRecap />
          </>
        )}
        {section === "home" && activeTab === "settings" && <SettingsView onSaved={refreshDashboard} />}
        {section === "growth" && (
          <>
            <HabitHistoryView />
            <AchievementsView />
            <QuestBoard onXpClaimed={refreshDashboard} />
            <ConsistencyCard activeDays={dashboardData?.activeDays} />
            <WeeklyTargetCard />
          </>
        )}
        {section === "activity" && (
          <>
            {activeTab === "fast" && <FastView />}
            {activeTab === "workout" && <WorkoutView />}
            {activeTab === "nutrition" && <CalorieTracker />}
            {activeTab === "mealprep" && <MealPrepView />}
            {activeTab === "fastReport" && <FastReport />}
          </>
        )}
        {section === "progress" && (
          <>
            <ProgressView onWeightLogged={refreshDashboard} onOpenDailyLog={openDailyLog} />
            <EtaInsightCard />
            <BmiVisual weight={dashboardData?.currentWeight ?? 0} heightCm={dashboardData?.heightCm ?? 0} />
          </>
        )}
        {section === "learn" && (
          <>
            {activeTab === "library" && <LearningView onLessonClick={openLesson} />}
            {activeTab === "lesson" && activeLessonId && activeModuleId && (
              <LessonView
                moduleId={activeModuleId}
                lessonId={activeLessonId}
                onClose={() => setActiveTab("library")}
                onLessonCompleted={refreshDashboard}
                onNextLesson={(nextLessonId) => setActiveLessonId(nextLessonId)}
                onPrevLesson={(prevLessonId) => setActiveLessonId(prevLessonId)}
              />
            )}
          </>
        )}
      </main>

      <Navbar
        section={section}
        setSection={switchSection}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenMore={() => setMoreOpen(true)}
        onCloseMore={() => setMoreOpen(false)}
      />

      <button
        onClick={openCoach}
        onPointerDown={onCoachDown}
        onPointerMove={onCoachMove}
        onPointerUp={onCoachUp}
        aria-label="Buka Coach AI"
        className="fixed z-40 touch-none select-none"
        style={coachPos ? { left: coachPos.x, top: coachPos.y } : { right: 16, bottom: 100 }}
      >
        <div className="relative w-14 h-14 rounded-full bg-[var(--lean-surface)] border-2 border-emerald-500/30 shadow-xl shadow-emerald-500/20 flex items-center justify-center overflow-hidden">
          <img src="/mascot.webp" alt="Coach AI" className="w-12 h-12 rounded-full object-cover object-top" />
          <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-[var(--lean-bg)] animate-pulse" />
        </div>
      </button>

      {coachOpen && (
        <div className="fixed inset-0 z-[60] bg-[var(--lean-bg)]">
          <AiReviewView onClose={() => setCoachOpen(false)} />
        </div>
      )}

      {moreOpen && (
        <div className="fixed inset-0 z-[70] bg-[var(--lean-bg)]/60 backdrop-blur-sm" onClick={() => setMoreOpen(false)}>
          <div className="absolute bottom-0 left-0 right-0 bg-[var(--lean-surface)] rounded-t-3xl p-6 pb-10 max-w-4xl mx-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-[var(--lean-text)]">Menu Lainnya</h3>
              <button onClick={() => setMoreOpen(false)} className="text-[var(--lean-text-muted)] text-sm font-semibold px-3 py-1.5 rounded-xl border border-[var(--lean-border)] hover:bg-[var(--lean-surface-lift)]">Tutup</button>
            </div>
            {moreSections.includes(section) ? (
              <div className="grid grid-cols-3 gap-4">
                {[
                  { id: "fast", label: "Puasa", icon: <Moon className="w-8 h-8" /> },
                  { id: "workout", label: "Workout", icon: <Dumbbell className="w-8 h-8" /> },
                  { id: "nutrition", label: "Nutrisi", icon: <Utensils className="w-8 h-8" /> },
                  { id: "mealprep", label: "Meal Prep", icon: (
                    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 3h1a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3V7a4 4 0 0 1 4-4z" />
                      <circle cx="12" cy="13" r="3" />
                    </svg>
                  ) },
                  { id: "fastReport", label: "Laporan Puasa", icon: (
                    <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10 9 9 9 8 9" />
                    </svg>
                  ) },
                ].map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setActiveTab(item.id); setMoreOpen(false); }}
                      className={`flex flex-col items-center justify-center gap-2.5 py-8 rounded-3xl border transition-all duration-200 ${
                        isActive
                          ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400 shadow-sm shadow-emerald-500/20"
                          : "bg-[var(--lean-surface)] border-[var(--lean-border)] text-[var(--lean-text-muted)] hover:border-emerald-500/40 hover:text-emerald-400 hover:shadow-md hover:bg-[var(--lean-surface-lift)]"
                      } min-h-[120px]`}
                    >
                      {item.icon}
                      <span className="text-sm font-semibold leading-tight">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                <button
                  key="settings"
                  onClick={() => { setSection("home"); setActiveTab("settings"); setMoreOpen(false); }}
                  className="flex flex-col items-center gap-2.5 py-8 rounded-3xl border transition-all duration-200 border-[var(--lean-border)] text-[var(--lean-text-muted)] hover:border-emerald-500/40 hover:text-emerald-400 hover:shadow-md hover:bg-[var(--lean-surface-lift)] min-h-[120px]"
                >
                  <SettingsIcon className="w-8 h-8" />
                  <span className="text-sm font-semibold leading-tight">Setting</span>
                </button>
                <button
                  onClick={() => { setShowTour(true); setMoreOpen(false); }}
                  className="flex flex-col items-center gap-2.5 py-8 rounded-3xl border transition-all duration-200 border-[var(--lean-border)] text-[var(--lean-text-muted)] hover:border-emerald-500/40 hover:text-emerald-400 hover:shadow-md hover:bg-[var(--lean-surface-lift)] min-h-[120px]"
                >
                  <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                    <path d="M12 17h.01" />
                  </svg>
                  <span className="text-sm font-semibold leading-tight">Petunjuk</span>
                </button>
                <button
                  key="logout"
                  onClick={() => { handleLogout(); setMoreOpen(false); }}
                  className="flex flex-col items-center gap-2.5 py-8 rounded-3xl border transition-all duration-200 border-[var(--lean-border)] text-[var(--lean-text-muted)] hover:border-rose-500/40 hover:text-rose-400 hover:shadow-md hover:bg-[var(--lean-surface-lift)] min-h-[120px]"
                >
                  <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  <span className="text-sm font-semibold leading-tight">Keluar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      <InstallPrompt />
      <MilestoneToast />
      {showTour && <OnboardingTour onDone={handleTourDone} />}
    </div>
  );
}

function SettingsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1h-1.24a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1h1.24a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-.33 1.82 1.65 1.65 0 0 0 1.51 1z" />
    </svg>
  );
}
