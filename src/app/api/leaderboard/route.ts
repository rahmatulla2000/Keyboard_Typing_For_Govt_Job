import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api';

// GET /api/leaderboard - Global rankings by XP and best WPM (Typing Tests ONLY for WPM)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') ?? 'xp'; // xp | wpm

    if (type === 'wpm') {
      const topResults = await prisma.typingResult.findMany({
        where: {
          session: { isTest: true },
        },
        orderBy: { wpm: 'desc' },
        take: 25,
        include: {
          user: {
            select: { id: true, name: true, username: true, level: true, xpPoints: true },
          },
          session: {
            select: { mode: true, duration: true },
          },
        },
      });
      return successResponse(topResults);
    }

    const topUsers = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        isActive: true,
        OR: [{ deviceId: null }, { username: { not: null } }],
      },
      orderBy: { xpPoints: 'desc' },
      take: 25,
      select: {
        id: true,
        name: true,
        username: true,
        xpPoints: true,
        level: true,
        streak: true,
        _count: {
          select: {
            lessonProgress: { where: { completed: true } },
            typingSessions: true,
          },
        },
      },
    });

    return successResponse(topUsers);
  } catch (error) {
    console.error('Leaderboard error:', error);
    return errorResponse('Failed to load leaderboard', 500);
  }
}
