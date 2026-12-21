"use client";

import React, { useState, useEffect, useRef } from "react";
import { api } from "@/lib/api";
import { wibDate } from "@/lib/time";
import { resizeImage } from "@/lib/image";
import { FoodItemData, MealLogData, WorkoutLogData } from "@/types";
import { calcCaloriePlan, ageFromBirthdate, ActivityLevel, Goal } from "@/lib/tdde";
import { Search, Plus, Trash2, Sparkles } from "lucide-react";

const MEALS = [
  { id: "breakfast", label: "Sarapan" },
  { id: "lunch", label: "Siang" },
  { id: "dinner", label: "Malam" },
  { id: "snack", label: "Camilan" },
];

const MAX_PHOTO_PER_DAY = 100;

export const CalorieTracker: React.FC = () => {
  const todayStr = wibDate();
  const [date, setDate] = useState(todayStr);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FoodItemData[]>([]);
  const [meals, setMeals] = useState<MealLogData[]>([]);
  const [mealType, setMealType] = useState("breakfast");
  const [target, setTarget] = useState(2000);
  const [bmr, setBmr] = useState(0);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoMsg, setPhotoMsg] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [foodLoading, setFoodLoading] = useState(false);
  const logging = useRef(false);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const data = await api.getMeals(date);
      if (isMounted) setMeals(data);
    })();
    return () => { isMounted = false; };
  }, [date]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const s = await api.getSettings();
        if (isMounted) {
          setTarget(s.calorieTarget ?? 2000);
          const plan = calcCaloriePlan({
            sex: (s.sex as "male" | "female") ?? "male",
            weightKg: s.currentWeight,
            heightCm: s.heightCm,
            age: ageFromBirthdate(s.birthdate),
            activity: (s.activityLevel as ActivityLevel) ?? "moderate",
            goal: (s.goal ?? "cut") as Goal,
          });
          setBmr(plan.bmr);
        }
      } catch { /* ignore */ }
    })();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    const t = setTimeout(async () => {
      if (query.trim().length >= 2) {
        setAiLoading(true);
        try {
          const r = await api.estimateFood(query);
          setResults([{
            id: -1,
            name: `${r.name}${r.quantity > 1 ? ` ×${r.quantity}` : ''}`,
            serving: `${r.perServing} kcal/porsi • AI estimate`,
            calories: r.calories,
            protein: r.protein,
            carbs: r.carbs,
            fat: r.fat,
          }]);
        } catch {
          setResults([]);
        }
        setAiLoading(false);
      } else {
        setResults([]);
      }
    }, 600);
    return () => clearTimeout(t);
  }, [query]);

  const refresh = async () => {
    const data = await api.getMeals(date);
    setMeals(data);
  };

  const addFood = async (food: FoodItemData) => {
    if (logging.current) return;
    logging.current = true;
    setFoodLoading(true);
    try {
      await api.logMeal({
        date, mealType, foodName: food.name, quantity: 1,
        calories: food.calories, protein: food.protein, carbs: food.carbs, fat: food.fat,
      });
      setQuery(""); setResults([]);
      await refresh();
    } finally {
      logging.current = false;
      setFoodLoading(false);
    }
  };

  const removeMeal = async (id: number) => {
    await api.deleteMeal(id);
    await refresh();
  };

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || logging.current) return;
    logging.current = true;
    setPhotoLoading(true); setPhotoMsg("");
    try {
      const base64 = await resizeImage(file, 1024, "image/jpeg", 0.8);
      const r = await api.analyzeFoodPhoto(base64);
      await api.logMeal({
        date, mealType, foodName: `📸 ${r.name}`, quantity: 1,
        calories: r.calories, protein: r.protein, carbs: r.carbs, fat: r.fat,
      });
      await refresh();
    } catch (err) {
      const msg = String(err);
      setPhotoMsg(msg.includes("429") ? `Limit foto hari ini habis (${MAX_PHOTO_PER_DAY}/${MAX_PHOTO_PER_DAY}). Input manual dulu ya!` : "Analisis gagal — coba input manual.");
    } finally {
      logging.current = false;
      setPhotoLoading(false);
      e.target.value = "";
    }
  };

  const totals = meals.reduce(
    (acc, m) => ({ calories: acc.calories + m.calories, protein: acc.protein + m.protein, carbs: acc.carbs + m.carbs, fat: acc.fat + m.fat }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
  const pct = Math.min(100, (totals.calories / target) * 100);

  const photoUsed = meals.filter((m) => m.foodName.startsWith("📸")).length;
  const photoLeft = Math.max(0, MAX_PHOTO_PER_DAY - photoUsed);

  return (
    <div className="bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-3xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Asupan Makanan</span>
          <h3 className="text-xl font-bold text-[var(--lean-text)] flex items-center gap-2">Makanan Hari Ini</h3>
        </div>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-[var(--lean-surface)]/40 px-3 py-2 rounded-xl border border-[var(--lean-border)] text-xs font-mono text-[var(--lean-text-muted)] focus:outline-none" />
      </div>

      {/* Totals vs target */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-semibold">
          <span className="text-[var(--lean-text-muted)]">Target: {target} kcal</span>
          <span className="text-emerald-400 font-mono">P {Math.round(totals.protein)}g • C {Math.round(totals.carbs)}g • F {Math.round(totals.fat)}g</span>
        </div>
        <div className="w-full h-3 bg-[var(--lean-border)] rounded-full overflow-hidden p-0.5 border border-transparent">
          <div className={`h-full rounded-full transition-all duration-300 bg-gradient-to-r from-emerald-500 to-teal-400`} style={{ width: `${pct}%` }} />
        </div>
        {bmr > 0 && (
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[var(--lean-text-muted)] font-mono">BMR {bmr}</span>
          </div>
        )}
      </div>

      {/* Pilih waktu makan */}
      <div className="flex gap-2 flex-wrap">
        {MEALS.map((m) => (
          <button key={m.id} onClick={() => setMealType(m.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition ${mealType === m.id ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40" : "bg-[var(--lean-surface)]/40 text-[var(--lean-text-muted)] border-[var(--lean-border)] hover:border-emerald-500/50"}`}>
            {m.label}
          </button>
        ))}
      </div>

      {/* Search makanan — AI POWERED */}
      <div className="relative">
        <div className="flex items-center gap-2 bg-[var(--lean-surface)]/40 px-3.5 py-2.5 rounded-2xl border border-[var(--lean-border)] focus-within:border-emerald-500 transition-colors">
          <Search className="w-4 h-4 text-emerald-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik apa aja... (donat cokelat 3, mie goreng jumbo, hamburger)"
            className="bg-transparent text-xs text-[var(--lean-text-muted)] focus:outline-none w-full"
          />
          {aiLoading && (
            <span className="inline-flex gap-1 shrink-0">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </span>
          )}
        </div>
        {results.length > 0 && (
          <div className="absolute z-20 mt-1 w-full bg-[var(--lean-surface)] border border-[var(--lean-border)] rounded-2xl overflow-hidden shadow-2xl max-h-56 overflow-y-auto">
            {results.map((f) => (
              <button key={f.id} onClick={() => addFood(f)} disabled={foodLoading} className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-[var(--lean-border)] transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                <div>
                  <p className="text-xs font-semibold text-[var(--lean-text)] flex items-center gap-1.5">
                    {f.name}
                    <Sparkles className="w-3 h-3 text-emerald-400" />
                  </p>
                  <p className="text-[10px] text-[var(--lean-text-muted)]">{f.serving}</p>
                </div>
                <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">{f.calories} kcal <Plus className="w-3 h-3" /></span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TOMBOL FOTO MAKANAN — Kamera / Gallery */}
      <div className="flex flex-col items-center justify-center gap-3 pt-1">
        <div className="relative grid grid-cols-2 gap-3 w-full sm:w-auto">
          <label className={`relative rounded-2xl overflow-hidden border-2 transition ${
            photoLeft === 0 || photoLoading
              ? "border-[var(--lean-border)] opacity-60 cursor-not-allowed pointer-events-none"
              : "border-emerald-500/30 cursor-pointer hover:border-emerald-500 active:scale-95"
          }`}>
            <img src="/camera.webp" alt="Camera" className="w-full h-36 object-contain" />
            <span className="block text-center text-xs font-semibold text-[var(--lean-text-muted)] py-1.5">Camera</span>
            <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhoto} disabled={photoLoading || photoLeft === 0} />
          </label>

          <label className={`relative rounded-2xl overflow-hidden border-2 transition ${
            photoLeft === 0 || photoLoading
              ? "border-[var(--lean-border)] opacity-60 cursor-not-allowed pointer-events-none"
              : "border-emerald-500/30 cursor-pointer hover:border-emerald-500 active:scale-95"
          }`}>
            <img src="/galery.webp" alt="Gallery" className="w-full h-36 object-contain" />
            <span className="block text-center text-xs font-semibold text-[var(--lean-text-muted)] py-1.5">Gallery</span>
            <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} disabled={photoLoading || photoLeft === 0} />
          </label>

          {photoLoading && (
            <div className="absolute inset-0 z-10 bg-[var(--lean-bg)]/75 backdrop-blur-[1px] rounded-2xl flex flex-col items-center justify-center gap-2">
              <span className="inline-flex gap-1">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </span>
              <span className="text-[11px] font-semibold text-[var(--lean-text-muted)]">Menganalisis foto...</span>
            </div>
          )}
        </div>

        {photoMsg && <span className="text-[11px] text-rose-400 text-center">{photoMsg}</span>}
      </div>

      {/* Log makanan hari ini */}
      {meals.length > 0 && (
        <div className="space-y-2 pt-1">
          {meals.map((m) => {
            const meal = MEALS.find((x) => x.id === m.mealType);
            return (
              <div key={m.id} className="flex items-center justify-between bg-[var(--lean-surface)]/40 border border-[var(--lean-border)] rounded-2xl px-4 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] font-mono text-[var(--lean-text-muted)] bg-[var(--lean-border)] px-2 py-0.5 rounded-lg border border-transparent">{meal?.label ?? m.mealType}</span>
                  <p className="text-xs font-semibold text-[var(--lean-text-muted)]">{m.foodName}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-emerald-400">{m.calories} kcal</span>
                  <button onClick={() => removeMeal(m.id!)} className="text-[var(--lean-text-muted)] hover:text-rose-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};


