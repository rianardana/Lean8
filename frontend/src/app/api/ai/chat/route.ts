import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionUserId } from '@/lib/session'
import { callGemini } from '@/lib/gemini'
import { stripMarkdown } from '@/lib/text'
import { wibDate, wibNow } from '@/lib/time'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId()
  if (userId == null) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { messages, conversationId } = (await req.json()) as {
    messages: ChatMessage[]
    conversationId?: number
  }

  if (!messages || messages.length === 0) {
    return NextResponse.json({ error: 'messages required' }, { status: 400 })
  }

  // Resolve or create conversation
  let conversation: { id: number; title: string } | null = null
  if (conversationId) {
    conversation = await prisma.aIConversation.findUnique({
      where: { id: conversationId },
      select: { id: true, title: true },
    })
    if (!conversation || (await prisma.aIConversation.findUnique({ where: { id: conversationId }, select: { userId: true } }))?.userId !== userId) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }
  } else {
    const firstUserMsg = messages.find((m) => m.role === 'user')
    conversation = await prisma.aIConversation.create({
      data: {
        userId,
        title: firstUserMsg ? firstUserMsg.content.slice(0, 60) : 'Percakapan Coach AI',
      },
      select: { id: true, title: true },
    })
  }

  // Save all new user messages not already persisted
  const existingHistory = await prisma.aIMessage.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: 'asc' },
    select: { role: true, content: true, createdAt: true },
  })

  const newUserMessages = messages.filter((m) => m.role === 'user')
  for (const m of newUserMessages) {
    const alreadyExists = existingHistory.some((h) => h.content === m.content && h.role === 'user')
    if (!alreadyExists) {
      await prisma.aIMessage.create({
        data: { conversationId: conversation.id, role: 'user', content: m.content },
      })
    }
  }

  // Build full conversation history for Gemini
  const fullHistory: { role: 'user' | 'model'; content: string }[] = existingHistory.map((h) => ({
    role: h.role === 'user' ? 'user' : 'model',
    content: h.content,
  }))

  // Gather behavior context for system prompt
  const [user, todayLog, todayMeals, weights, logs7, reflections] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.dailyLog.findUnique({ where: { userId_date: { userId, date: wibDate() } } }),
    prisma.mealLog.findMany({ where: { userId, date: wibDate() }, orderBy: { createdAt: 'asc' } }),
    prisma.weightLog.findMany({ where: { userId }, orderBy: { date: 'desc' }, take: 8 }),
    prisma.dailyLog.findMany({ where: { userId }, orderBy: { date: 'desc' }, take: 7 }),
    prisma.reflection.findMany({ where: { userId, date: { gte: wibDate(new Date(Date.now() - 6 * 86400000)) } }, orderBy: { date: 'desc' } }),
  ])

  const workoutDays7 = logs7.filter((l) => l.workout).length
  const isBulk = user?.goal === 'bulk'
  const now = wibNow()
  const hourNow = now.getHours()
  const partOfDay = hourNow < 11 ? 'pagi' : hourNow < 15 ? 'siang' : hourNow < 19 ? 'sore' : 'malam'
  const timeNow = `${String(hourNow).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} (${partOfDay})`
  const newUser = logs7.length === 0

  const latestW = weights[0]?.weight
  const weekAgoW = weights[weights.length - 1]?.weight
  const weightDelta = latestW && weekAgoW ? Math.round((latestW - weekAgoW) * 10) / 10 : null

  const kcalToday = todayMeals.reduce((s, m) => s + m.calories, 0)
  const proteinToday = todayMeals.reduce((s, m) => s + m.protein, 0)
  const mealsSummary = todayMeals.length
    ? todayMeals.map((m) => `${m.foodName} (${m.calories}kcal)`).join(', ')
    : 'belum ada makanan tercatat hari ini'

  const completedHabits = [
    todayLog?.workout ? 'Gerak' : null,
    todayLog?.ifCompleted ? (isBulk ? 'Surplus' : 'Puasa') : null,
    todayLog?.proteinCompleted ? 'Protein' : null,
    todayLog?.waterCompleted ? 'Air' : null,
    todayLog?.sleepCompleted ? 'Tidur' : null,
    todayLog?.noSnack ? 'No snack' : null,
  ].filter(Boolean)

  const habitTrend = logs7.map((l) => ({
    date: l.date,
    count: [l.workout, l.ifCompleted, l.proteinCompleted, l.waterCompleted, l.sleepCompleted, l.noSnack].filter(Boolean).length,
  }))

  const reflectionEntries = reflections.map((r) => `${r.date}: ${JSON.stringify(r.answers)}`).join('; ') || 'belum ada refleksi minggu ini'

  const contextBlock = `
=== KONTEKS USER ===
Nama: ${user?.name ?? 'User'}
Goal: ${isBulk ? 'BULKING (naik berat/otot)' : 'CUTTING (turun berat/lean)'}
Berat sekarang: ${latestW ?? user?.currentWeight ?? '?'} kg
Target berat: ${user?.targetWeight ?? '?'} kg
Tinggi: ${user?.heightCm ?? '?'} cm
Target protein: ${user?.proteinTargetGrams ?? '?'} g/hari

Waktu sekarang: ${timeNow}
Makanan hari ini: ${mealsSummary}
Total kalori hari ini: ${Math.round(kcalToday)} kcal
Protein masuk hari ini: ${Math.round(proteinToday)} g
Tren berat 7 hari: ${weightDelta === null ? 'data belum cukup' : `${weightDelta > 0 ? '+' : ''}${weightDelta} kg`}

Daily log hari ini (habit yang terselesaikan): ${completedHabits.length > 0 ? completedHabits.join(', ') : 'belum ada'}

Trend kebiasaan 7 hari (jumlah terselesaikan/6 per hari):
${habitTrend.map((h) => `- ${h.date}: ${h.count}/6`).join('\n')}

Refleksi minggu ini:
${reflectionEntries}

Rekap 7 hari terakhir:
${newUser ? 'User BARU — belum ada history minggu ini.' : `- Hari workout tercatat: ${workoutDays7}/${logs7.length}`}
${todayLog?.notes ? `Catatan user: ${todayLog.notes}` : ''}
=== END KONTEKS ===
`

  const systemPrompt = `Kamu adalah Lean Mode Coach, ahli nutrisi & diet personal berbasis di Indonesia.

SCOPE (HANYA jawab ini): nutrisi, kalori, masakan Indonesia, diet, IF, exercise, sleep, habit, progress.
DI LUAR SCOPE (TOLAK SOPAN): politik, agama, diagnosa medis serius, pertanyaan personal tentang AI.
STYLE: Bahasa Indonesia casual, to-the-point, pakai konteks user, actionable, max 3-4 kalimat, tanpa markdown (no ** atau *).

PENTING:
- Hormati Goal user: BULKING jangan suruh defisit/puas, CUTTING jangan suruh surplus.
- Perhatikan Waktu sekarang. Kalau masih pagi/siang, jangan simpulkan user kurang makan/kalori — hari belum selesai.
- Kalau user BARU (belum ada history), jangan vonis "seminggu buruk". Sambut hangat.
- Bicara tentang kebiasaan sebagai tindakan positif, bukan penilaian atau hukuman. Hindari kata "gagal", "buruk", "bolong", atau "streak tanpa workout".
- Fokus pada apa yang sudah dilakukan dan satu langkah kecil berikutnya yang bisa dilakukan.
- Gunakan data refleksi dan trend kebiasaan untuk beri saran yang personal & grounded.

${contextBlock}

Ingat: kamu ahli nutrisi & diet, bukan general chatbot.`

  const contents = [
    { role: 'user', parts: [{ text: systemPrompt }] },
    { role: 'model', parts: [{ text: 'Siap, saya Lean Mode Coach. Saya hanya akan menjawab pertanyaan seputar nutrisi, diet, exercise, dan kesehatan. Apa yang bisa saya bantu?' }] },
    ...fullHistory.map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    })),
    ...messages.slice(-1).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    })),
  ]

  const gem = await callGemini({ contents })

  if (!gem.ok || !gem.res) {
    return NextResponse.json({ error: 'AI failed', detail: gem.detail }, { status: 502 })
  }

  const data = await gem.res.json()
  const reply: string = stripMarkdown(data.candidates?.[0]?.content?.parts?.[0]?.text ?? 'Maaf, saya tidak bisa menjawab itu.')

  // Save assistant reply
  await prisma.aIMessage.create({
    data: { conversationId: conversation.id, role: 'assistant', content: reply },
  })

  // Update conversation timestamp
  await prisma.aIConversation.update({
    where: { id: conversation.id },
    data: { updatedAt: new Date() },
  })

  const historyWithReply = fullHistory.concat(
    messages.slice(-1).map((m) => ({ role: m.role as 'user' | 'model', content: m.content })),
    { role: 'model', content: reply }
  )

  return NextResponse.json({ reply, conversationId: conversation.id, history: historyWithReply })
}
