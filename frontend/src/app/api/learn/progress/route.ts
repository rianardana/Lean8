import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionUserId } from '@/lib/session'
import { awardXp } from '@/lib/xp'

export async function GET(req: NextRequest) {
  try {
    const userId = await getSessionUserId()
    if (userId == null) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const progress = await prisma.lessonProgress.findMany({
      where: { userId },
      select: { lessonId: true, completed: true, completedAt: true, xpGained: true },
    })

    return NextResponse.json({ progress })
  } catch (err) {
    console.error('GET /api/learn/progress failed:', err)
    return NextResponse.json({ progress: [] })
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getSessionUserId()
    if (userId == null) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const input = (await req.json()) as { lessonId: string; xpReward?: number }
    if (!input.lessonId) {
      return NextResponse.json({ error: 'lessonId required' }, { status: 400 })
    }

    const xpReward = Math.max(0, input.xpReward ?? 0)

    const saved = await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId: input.lessonId } },
      update: { completed: true, completedAt: new Date(), xpGained: xpReward },
      create: { userId, lessonId: input.lessonId, completed: true, completedAt: new Date(), xpGained: xpReward },
    })

    await awardXp(userId, "learn", `lesson:${input.lessonId}`, xpReward)

    return NextResponse.json({ ...saved, xpGained: xpReward })
  } catch (err) {
    console.error('POST /api/learn/progress failed:', err)
    return NextResponse.json({ error: 'Failed to save progress' }, { status: 500 })
  }
}
