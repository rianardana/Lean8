"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { addDaysYmd, wibDate, ymd } from "@/lib/time";
import { FastData } from "@/types";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

type Range = "day" | "week" | "month" | "year";

const RANGES: { id: Range; label: string }[] = [
  { id: "day", label: "Harian" },
  { id: "week", label: "Mingguan" },
  { id: "month", label: "Bulanan" },
  { id: "year", label: "Tahunan" },
];

const RANGE_HINT: Record<Range, string> = {
  day: "Jam puasa per hari dalam rentang tanggal terpilih.",
  week: "Jam puasa per hari dalam minggu terpilih (Senin–Minggu).",
  month: "Jam puasa per hari dalam bulan terpilih.",
  year: "Jam puasa per bulan dalam tahun terpilih.",
};

const STEP_LABEL: Record<Range, { prev: string; next: string; reset: string }> = {
  day: { prev: "Rentang sebelumnya", next: "Rentang berikutnya", reset: "7 hari terakhir" },
  week: { prev: "Minggu sebelumnya", next: "Minggu berikutnya", reset: "Minggu ini" },
  month: { prev: "Bulan sebelumnya", next: "Bulan berikutnya", reset: "Bulan ini" },
  year: { prev: "Tahun sebelumnya", next: "Tahun berikutnya", reset: "Tahun ini" },
};

interface Bucket {
  label: string;
  showLabel: boolean;
  start: number;
  end: number;
  hours: number;
}

interface Period {
  buckets: Bucket[];
  start: number;
  end: number;
  label: string;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

function parseYmd(value: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return { y, m, d };
}

function daysInMonth(y: number, m: number) {
  return new Date(y, m, 0).getDate();
}

function mondayOf(y: number, m: number, d: number): Date {
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date;
}

function diffDays(start: string, end: string): number {
  const s = parseYmd(start);
  const e = parseYmd(end);
  if (!s || !e) return 0;
  return Math.round((Date.UTC(e.y, e.m - 1, e.d) - Date.UTC(s.y, s.m - 1, s.d)) / 86400000);
}

function fmtDayMonth(date: Date) {
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function buildPeriod(range: Range, anchor: string, dayStart: string, dayEnd: string): Period {
  const p = parseYmd(anchor) ?? parseYmd(wibDate()) ?? { y: 1970, m: 1, d: 1 };
  const { y, m, d } = p;

  if (range === "day") {
    const s = parseYmd(dayStart) ?? p;
    const e = parseYmd(dayEnd) ?? p;
    const swapped = diffDays(dayStart, dayEnd) < 0;
    const first = swapped ? e : s;
    const count = Math.max(1, Math.abs(diffDays(dayStart, dayEnd)) + 1);
    const step = Math.ceil(count / 12);
    const buckets: Bucket[] = Array.from({ length: count }, (_, i) => {
      const date = new Date(first.y, first.m - 1, first.d + i);
      const next = new Date(first.y, first.m - 1, first.d + i + 1);
      return {
        label: count <= 7 ? date.toLocaleDateString("id-ID", { weekday: "short" }) : count <= 31 ? String(date.getDate()) : `${date.getDate()}/${date.getMonth() + 1}`,
        showLabel: count <= 14 || i === 0 || i === count - 1 || i % step === 0,
        start: date.getTime(),
        end: next.getTime(),
        hours: 0,
      };
    });
    const firstDate = new Date(first.y, first.m - 1, first.d);
    const lastDate = new Date(first.y, first.m - 1, first.d + count - 1);
    return {
      buckets,
      start: buckets[0].start,
      end: buckets[buckets.length - 1].end,
      label: count === 1
        ? firstDate.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
        : `${fmtDayMonth(firstDate)} – ${fmtDayMonth(lastDate)}`,
    };
  }

  if (range === "week") {
    const monday = mondayOf(y, m, d);
    const buckets: Bucket[] = Array.from({ length: 7 }, (_, i) => {
      const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const next = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i + 1);
      return {
        label: day.toLocaleDateString("id-ID", { weekday: "short" }),
        showLabel: true,
        start: day.getTime(),
        end: next.getTime(),
        hours: 0,
      };
    });
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    const label =
      monday.getMonth() === sunday.getMonth() && monday.getFullYear() === sunday.getFullYear()
        ? `${monday.getDate()} – ${sunday.getDate()} ${sunday.toLocaleDateString("id-ID", { month: "short", year: "numeric" })}`
        : `${fmtDayMonth(monday)} – ${fmtDayMonth(sunday)}`;
    return { buckets, start: buckets[0].start, end: buckets[buckets.length - 1].end, label };
  }

  if (range === "month") {
    const dim = daysInMonth(y, m);
    const buckets: Bucket[] = Array.from({ length: dim }, (_, i) => ({
      label: String(i + 1),
      showLabel: i % 5 === 0 || i === dim - 1,
      start: new Date(y, m - 1, i + 1).getTime(),
      end: new Date(y, m - 1, i + 2).getTime(),
      hours: 0,
    }));
    return {
      buckets,
      start: buckets[0].start,
      end: buckets[buckets.length - 1].end,
      label: new Date(y, m - 1, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" }),
    };
  }

  const buckets: Bucket[] = Array.from({ length: 12 }, (_, i) => ({
    label: new Date(y, i, 1).toLocaleDateString("id-ID", { month: "short" }),
    showLabel: true,
    start: new Date(y, i, 1).getTime(),
    end: new Date(y, i + 1, 1).getTime(),
    hours: 0,
  }));
  return { buckets, start: buckets[0].start, end: buckets[buckets.length - 1].end, label: String(y) };
}

function sessionRange(f: FastData): { start: number; end: number } | null {
  if (!f.endedAt) return null;
  const start = new Date(f.startedAt).getTime();
  const end = new Date(f.endedAt).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;
  return { start, end };
}

function fillBuckets(buckets: Bucket[], sessions: FastData[]) {
  for (const f of sessions) {
    const r = sessionRange(f);
    if (!r) continue;
    for (const b of buckets) {
      const overlap = Math.min(r.end, b.end) - Math.max(r.start, b.start);
      if (overlap > 0) b.hours += overlap / 3600000;
    }
  }
}

export const FastReport: React.FC = () => {
  const [todayStr] = useState(() => wibDate());
  const today = parseYmd(todayStr) ?? { y: 1970, m: 1, d: 1 };
  const [history, setHistory] = useState<FastData[]>([]);
  const [range, setRange] = useState<Range>("week");
  const [anchor, setAnchor] = useState(todayStr);
  const defaultDayStart = addDaysYmd(todayStr, -6);
  const [dayStart, setDayStart] = useState(defaultDayStart);
  const [dayEnd, setDayEnd] = useState(todayStr);
  const [loading, setLoading] = useState(true);
  const [chartEl, setChartEl] = useState<HTMLDivElement | null>(null);
  const [chartW, setChartW] = useState(320);

  useEffect(() => {
    if (!chartEl) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0].contentRect.width);
      if (w > 0) setChartW(w);
    });
    ro.observe(chartEl);
    return () => ro.disconnect();
  }, [chartEl]);

  useEffect(() => {
    let mounted = true;
    api.getFast().then((d) => { if (mounted) setHistory(d.history); }).catch(() => {}).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const anchorParts = parseYmd(anchor) ?? today;
  const period = buildPeriod(range, anchor, dayStart, dayEnd);
  const periodSessions = history.filter((f) => {
    const r = sessionRange(f);
    return r !== null && r.start < period.end && r.end > period.start;
  });
  fillBuckets(period.buckets, periodSessions);
  const buckets = period.buckets;
  const todayEnd = new Date(today.y, today.m - 1, today.d + 1).getTime();
  const visible = buckets.filter((b) => b.start < todayEnd);
  const completed = periodSessions.length;
  const totalHours = buckets.reduce((s, b) => s + b.hours, 0);
  const max = Math.max(1, ...visible.map((b) => b.hours));

  const mondayAnchor = mondayOf(anchorParts.y, anchorParts.m, anchorParts.d);
  const mondayToday = mondayOf(today.y, today.m, today.d);
  const atLatestPeriod =
    range === "day"
      ? dayEnd === todayStr
      : range === "week"
        ? mondayAnchor.getTime() === mondayToday.getTime()
        : range === "month"
          ? anchorParts.y === today.y && anchorParts.m === today.m
          : anchorParts.y === today.y;
  const dayIsDefault = dayStart === defaultDayStart && dayEnd === todayStr;
  const showReset = range === "day" ? !dayIsDefault : !atLatestPeriod;

  const applyDayRange = (startRaw: string, endRaw: string) => {
    const s = parseYmd(startRaw);
    const e = parseYmd(endRaw);
    if (!s || !e) return;
    let start = ymd(new Date(s.y, s.m - 1, s.d));
    let end = ymd(new Date(e.y, e.m - 1, e.d));
    if (start > todayStr) start = todayStr;
    if (end > todayStr) end = todayStr;
    if (start > end) {
      const tmp = start;
      start = end;
      end = tmp;
    }
    if (diffDays(start, end) + 1 > 366) start = addDaysYmd(end, -365);
    setDayStart(start);
    setDayEnd(end);
    setAnchor(end);
  };

  const step = (dir: 1 | -1) => {
    if (dir === 1 && atLatestPeriod) return;
    if (range === "day") {
      const len = Math.max(1, diffDays(dayStart, dayEnd) + 1);
      let newEnd = addDaysYmd(dayEnd, dir * len);
      if (newEnd > todayStr) newEnd = todayStr;
      applyDayRange(addDaysYmd(newEnd, -(len - 1)), newEnd);
      return;
    }
    const { y, m, d } = anchorParts;
    let next: Date;
    if (range === "week") next = new Date(y, m - 1, d + 7 * dir);
    else if (range === "month") next = new Date(y, m - 1 + dir, 1);
    else next = new Date(y + dir, m - 1, Math.min(d, daysInMonth(y + dir, m)));
    setAnchor(ymd(next));
  };

  const onDayStartPick = (value: string) => {
    if (parseYmd(value)) applyDayRange(value, dayEnd);
  };

  const onDayEndPick = (value: string) => {
    if (parseYmd(value)) applyDayRange(dayStart, value);
  };

  const onWeekPick = (value: string) => {
    const p = parseYmd(value);
    if (!p) return;
    const monday = mondayOf(p.y, p.m, p.d);
    setAnchor(ymd(monday.getTime() > mondayToday.getTime() ? new Date(today.y, today.m - 1, today.d) : monday));
  };

  const onMonthPick = (value: string) => {
    const match = /^(\d{4})-(\d{2})$/.exec(value);
    if (!match) return;
    const y = Number(match[1]);
    const m = Number(match[2]);
    if (m < 1 || m > 12) return;
    if (y > today.y || (y === today.y && m > today.m)) {
      setAnchor(todayStr);
      return;
    }
    setAnchor(ymd(new Date(y, m - 1, 1)));
  };

  const onYearPick = (value: string) => {
    const y = Number(value);
    if (!Number.isInteger(y)) return;
    if (y > today.y) {
      setAnchor(todayStr);
      return;
    }
    setAnchor(ymd(new Date(y, anchorParts.m - 1, Math.min(anchorParts.d, daysInMonth(y, anchorParts.m)))));
  };

  const yearSet = new Set<number>([today.y, anchorParts.y]);
  for (const f of history) {
    const y = new Date(f.startedAt).getFullYear();
    if (Number.isFinite(y) && y <= today.y) yearSet.add(y);
  }
  const yearOptions = [...yearSet].sort((a, b) => b - a);

  const W = chartW, H = 176, P = 12;
  const pts = visible.map((b, i) => {
    const x = ((i + 0.5) / visible.length) * W;
    const y = H - P - (b.hours / max) * (H - P * 2);
    return { x, y };
  });
  const line = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `0,${H} ${line} ${W},${H}`;

  const pickerInputClass = "bg-transparent text-xs font-mono text-slate-800 focus:outline-none cursor-pointer";

  if (loading) return <div className="text-center py-16 text-[var(--lean-text-muted)] text-sm animate-pulse">Memuat laporan...</div>;

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5">
        <div>
          <span className="text-xs font-mono text-emerald-600 uppercase tracking-wider">Laporan Puasa</span>
          <h2 className="text-2xl font-bold text-slate-900">Statistik Fasting</h2>
          <p className="text-xs text-[var(--lean-text-muted)] mt-1">{RANGE_HINT[range]}</p>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {RANGES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRange(r.id)}
              className={`px-2 py-2 rounded-xl text-xs font-semibold border truncate transition-all ${range === r.id ? "bg-emerald-500 border-emerald-400 text-slate-950" : "bg-slate-50 border-slate-200 text-[var(--lean-text-muted)] hover:border-slate-300"}`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={STEP_LABEL[range].prev}
              className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-[var(--lean-text-muted)] hover:border-slate-300 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-2xl border border-slate-200">
              <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
              {range === "day" && (
                <>
                  <label className="flex items-center gap-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--lean-text-muted)]">Dari</span>
                    <input type="date" aria-label="Tanggal mulai" value={dayStart} max={dayEnd} onChange={(e) => onDayStartPick(e.target.value)} className={pickerInputClass} />
                  </label>
                  <span className="text-xs text-[var(--lean-text-muted)]">–</span>
                  <label className="flex items-center gap-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--lean-text-muted)]">Sampai</span>
                    <input type="date" aria-label="Tanggal selesai" value={dayEnd} min={dayStart} max={todayStr} onChange={(e) => onDayEndPick(e.target.value)} className={pickerInputClass} />
                  </label>
                </>
              )}
              {range === "week" && (
                <input type="date" aria-label="Pilih tanggal dalam minggu" value={ymd(mondayAnchor)} max={todayStr} onChange={(e) => onWeekPick(e.target.value)} className={pickerInputClass} />
              )}
              {range === "month" && (
                <input type="month" aria-label="Pilih bulan dan tahun" value={`${anchorParts.y}-${pad2(anchorParts.m)}`} max={todayStr.slice(0, 7)} onChange={(e) => onMonthPick(e.target.value)} className={pickerInputClass} />
              )}
              {range === "year" && (
                <select aria-label="Pilih tahun" value={anchorParts.y} onChange={(e) => onYearPick(e.target.value)} className="bg-transparent text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer">
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              )}
            </div>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={atLatestPeriod}
              aria-label={STEP_LABEL[range].next}
              className="p-2 rounded-xl border border-slate-200 bg-slate-50 text-[var(--lean-text-muted)] hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            {showReset && (
              <button
                type="button"
                onClick={() => (range === "day" ? applyDayRange(defaultDayStart, todayStr) : setAnchor(todayStr))}
                className="px-3 py-1.5 rounded-full text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition"
              >
                {STEP_LABEL[range].reset}
              </button>
            )}
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-800">{period.label}</p>
          {range === "week" && (
            <p className="mt-0.5 text-[11px] text-[var(--lean-text-muted)]">Pilih tanggal apa pun di dalam minggu — laporan ditampilkan Senin sampai Minggu.</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <p className="text-[11px] text-[var(--lean-text-muted)] font-mono uppercase">Total Jam</p>
            <p className="text-2xl font-black text-emerald-600 font-mono">{totalHours.toFixed(0)}<span className="text-xs font-semibold text-[var(--lean-text-muted)]"> jam</span></p>
          </div>
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <p className="text-[11px] text-[var(--lean-text-muted)] font-mono uppercase">Sesi Selesai</p>
            <p className="text-2xl font-black text-emerald-600 font-mono">{completed}<span className="text-xs font-semibold text-[var(--lean-text-muted)]"> puasa</span></p>
          </div>
        </div>

        {completed === 0 ? (
          <p className="text-xs text-[var(--lean-text-muted)] text-center py-8">
            {history.length === 0
              ? "Belum ada puasa selesai. Mulai atau catat puasa dulu ya."
              : `Tidak ada puasa pada ${period.label.toLowerCase()}. Coba pilih tanggal lain.`}
          </p>
        ) : (
          <>
            <div ref={setChartEl} className="w-full">
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block overflow-visible">
                <defs>
                  <linearGradient id="fastGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <polygon points={area} fill="url(#fastGrad)" />
                <polyline points={line} fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                {pts.map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#fff" stroke="#10B981" strokeWidth="2" />
                ))}
              </svg>
              <div className="flex mt-1.5">
                {visible.map((b, i) => (
                  <span key={i} className="flex-1 text-center text-[10px] text-[var(--lean-text-muted)] truncate">{b.showLabel ? b.label : ""}</span>
                ))}
              </div>
            </div>

          </>
        )}
      </div>
    </div>
  );
};


