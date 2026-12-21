import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { getSessionUserId } from '@/lib/session'
import { wibDate } from '@/lib/time'
import { awardXp } from '@/lib/xp'

export async function GET(req: NextRequest) {
  const userId = await getSessionUserId()
  if (userId == null) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const date = req.nextUrl.searchParams.get('date') || wibDate()

  const reflection = await prisma.reflection.findUnique({ where: { userId_date: { userId, date } } })
  return NextResponse.json(reflection ?? null)
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId()
  if (userId == null) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const input = (await req.json()) as { date: string; answers: unknown }
  if (!input.date) return NextResponse.json({ error: 'date required' }, { status: 400 })
  if (!input.answers || typeof input.answers !== 'object' || Array.isArray(input.answers)) {
    return NextResponse.json({ error: 'answers required' }, { status: 400 })
  }

  const saved = await prisma.reflection.upsert({
    where: { userId_date: { userId, date: input.date } },
    update: { answers: input.answers as Prisma.InputJsonValue },
    create: { userId, date: input.date, answers: input.answers as Prisma.InputJsonValue },
  })
  await awardXp(userId, "reflection", input.date, 5)
  return NextResponse.json(saved)
}
