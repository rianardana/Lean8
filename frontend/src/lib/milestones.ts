export interface Milestone {
  id: string;
  title: string;
  desc: string;
}

const STREAK_STEPS = [3, 7, 14, 30, 60];
const REFLECTION_STEPS = [3, 7, 14, 30];
const DAYS_STEPS = [7, 30, 60, 90];

export function computeMilestones(
  streak: number,
  activeDays: number,
  reflectionStreak: number
): Milestone[] {
  const out: Milestone[] = [];
  for (const s of STREAK_STEPS) {
    if (streak >= s) out.push({ id: `streak-${s}`, title: `${s} Hari Streak!`, desc: "Konsisten tanpa putus, identitas lean makin kuat." });
  }
  for (const r of REFLECTION_STEPS) {
    if (reflectionStreak >= r) out.push({ id: `reflection-${r}`, title: `${r} Hari Refleksi!`, desc: "Mengakui progres harian, membangun kesadaran diri." });
  }
  for (const d of DAYS_STEPS) {
    if (activeDays >= d) out.push({ id: `days-${d}`, title: `${d} Hari Aktif!`, desc: `${d} hari mencatat, kebiasaan mulai terbentuk.` });
  }
  return out;
}
