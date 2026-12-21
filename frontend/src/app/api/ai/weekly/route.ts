import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionUserId } from '@/lib/session'
import { callGemini } from '@/lib/gemini'
import { stripMarkdown, stripEmoji } from '@/lib/text'
import { countCompleted } from '@/lib/stats'
import { wibDate } from '@/lib/time'

export async function GET() {
  const userId = await getSessionUserId()
  if (userId == null) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const dates: string[] = []
  for (let i = 6; i >= 0; i--) dates.push(wibDate(new Date(Date.now() - i * 86400000)))
  const from = dates[0]
  const to = dates[6]

  const [user, weights, logs, reflections, workouts] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.weightLog.findMany({ where: { userId, date: { gte: from, lte: to } }, orderBy: { date: 'asc' } }),
    prisma.dailyLog.findMany({ where: { userId, date: { gte: from, lte: to } }, orderBy: { date: 'asc' } }),
    prisma.reflection.findMany({ where: { userId, date: { gte: from, lte: to } }, orderBy: { date: 'asc' } }),
    prisma.workoutLog.findMany({ where: { userId, date: { gte: from, lte: to } } }),
  ])

  const isBulk = user?.goal === 'bulk'
  const current = weights.length ? weights[weights.length - 1].weight : (user?.currentWeight ?? 86)

  const consistency = logs.length
    ? Math.round((logs.reduce((s, l) => s + countCompleted(l), 0) / (logs.length * 6)) * 100)
    : 0
  const activeDays = logs.filter((l) => countCompleted(l) > 0).length
  const workoutCount = workouts.length
  const workoutMinutes = workouts.reduce((s, w) => s + w.minutes, 0)
  const reflectionDays = reflections.length

  const habitCounts: Record<string, number> = {}
  for (const l of logs) {
    for (const k of ["workout", "ifCompleted", "proteinCompleted", "waterCompleted", "sleepCompleted", "noSnack"] as const) {
      if (l[k]) habitCounts[k] = (habitCounts[k] || 0) + 1
    }
  }

  const topHabits = Object.entries(habitCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k, v]) => `${k}: ${v}/7`)
    .join(" • ")

  const reflectionSummary = reflections.length
    ? reflections.map((r) => `${r.date}: ${JSON.stringify(r.answers)}`).join("; ")
    : "belum ada refleksi"

  const dataBlock = `
Rentang: ${from} s/d ${to}
Goal: ${isBulk ? 'BULKING (naik otot)' : 'CUTTING (turun berat/lean)'}
Berat sekarang: ${current} kg (indikator pendukung)

Konsistensi habit: ${consistency}% (${activeDays}/7 hari aktif)
Habit paling sering: ${topHabits || "belum ada data"}
Workout: ${workoutCount} sesi, ${workoutMinutes} menit
Refleksi tercatat: ${reflectionDays}/7 hari
Isi refleksi: ${reflectionSummary}
`

  const prompt = `Kamu Lean Mode Coach, personal coach yang ramah dan non-judgmental.

TUGAS: Tulis rekap mingguan perilaku (7 hari terakhir) untuk user. Fokus pada kebiasaan yang sudah terbangun + 2-3 saran kecil untuk minggu depan. Bukan tentang berat badan atau hukuman.

ATURAN:
- Grounded ke data: sebut angka spesifik (konsistensi habit, workout, refleksi), bukan pujian kosong.
- Berbicara tentang kebiasaan sebagai tindakan positif, bukan penilaian atau hukuman. Hindari kata "gagal", "buruk", "bolong".
- Jika ada metrik 0/kosong, dorong dengan lembut untuk mulai kecil, jangan pura-pura prestasi.
- Sertakan insight dari refleksi user jika ada.
- Hormati goal: CUTTING = fokus perilaku lean; BULKING = fokus perilaku naik otot.
- Bahasa Indonesia casual, hangat, to-the-point. Format: 3-5 poin pendek, tiap poin diawali "•", tanpa markdown lain. JANGAN pakai emoji sama sekali.

=== DATA MINGGU INI ===
${dataBlock}=== END DATA ===

Tulis rekapnya:`

  const gem = await callGemini({ contents: [{ parts: [{ text: prompt }] }] })
  let recap = ''

  if (gem.ok && gem.res) {
    const data = await gem.res.json()
    recap = stripEmoji(
      stripMarkdown(
        (data.candidates?.[0]?.content?.parts ?? [])
          .filter((p: { text?: string }) => p.text)
          .map((p: { text?: string }) => p.text)
          .join('')
          .trim()
      )
    )
  }

  if (!recap) {
    recap = `• Konsistensi habit minggu ini ${consistency}% (${activeDays}/7 hari aktif).\n• ${workoutCount} sesi workout (${workoutMinutes} menit).\n• Refleksi tercatat ${reflectionDays}/7 hari.\n• ${topHabits ? `Habit terkuat: ${topHabits}.` : "Mulai kecil dari satu kebiasaan yang rasakan ringan."}\n• Pertahankan ritmenya minggu depan — konsistensi kecil tiap hari yang bikin beda.`
  }

  return NextResponse.json({
    rangeStart: from,
    rangeEnd: to,
    recap,
    stats: { consistency, activeDays, workoutCount, workoutMinutes, reflectionDays },
  })
}
