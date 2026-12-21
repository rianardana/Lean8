import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionUserId } from '@/lib/session'

export async function GET(req: NextRequest) {
  const userId = await getSessionUserId()
  if (userId == null) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const conversationId = req.nextUrl.searchParams.get('conversationId')
  if (conversationId) {
    const messages = await prisma.aIMessage.findMany({
      where: { conversationId: Number(conversationId) },
      orderBy: { createdAt: 'asc' },
      select: { id: true, role: true, content: true, createdAt: true },
    })
    return NextResponse.json({ conversationId: Number(conversationId), messages })
  }

  const conversations = await prisma.aIConversation.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    select: { id: true, title: true, createdAt: true, updatedAt: true },
    take: 20,
  })
  return NextResponse.json({ conversations })
}

export async function POST(req: NextRequest) {
  const userId = await getSessionUserId()
  if (userId == null) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const input = (await req.json()) as {
    conversationId?: number
    role?: string
    content?: string
    title?: string
  }

  // Create a new conversation
  if (input.title && !input.conversationId) {
    const conversation = await prisma.aIConversation.create({
      data: { userId, title: input.title || 'Percakapan Coach AI' },
      select: { id: true, title: true, createdAt: true },
    })
    return NextResponse.json({ conversation })
  }

  // Send a message within a conversation
  if (!input.conversationId || !input.content) {
    return NextResponse.json({ error: 'conversationId and content required' }, { status: 400 })
  }

  const conversation = await prisma.aIConversation.findUnique({
    where: { id: input.conversationId },
    select: { id: true, userId: true },
  })
  if (!conversation || conversation.userId !== userId) {
    return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
  }

  // Save user message
  const userMessage = await prisma.aIMessage.create({
    data: { conversationId: input.conversationId, role: 'user', content: input.content },
    select: { id: true, role: true, content: true, createdAt: true },
  })

  // Load recent history for context
  const history = await prisma.aIMessage.findMany({
    where: { conversationId: input.conversationId },
    orderBy: { createdAt: 'asc' },
    take: 50,
    select: { role: true, content: true },
  })

  // Update conversation timestamp
  await prisma.aIConversation.update({
    where: { id: input.conversationId },
    data: { updatedAt: new Date() },
  })

  return NextResponse.json({ userMessage, history })
}
