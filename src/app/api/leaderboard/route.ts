import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { successResponse, errorResponse } from '@/lib/server/api';

// GET /api/leaderboard - Global, Bangla, and English rankings
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') ?? 'wpm'; // xp | wpm
    const scope = searchParams.get('scope') ?? 'global'; // global | bn | en

    const modeFilter =
      scope === 'bn'
        ? { in: ['AVRO', 'BIJOY'] }
        : scope === 'en'
          ? 'ENGLISH'
          : undefined;

    if (type === 'wpm') {
      const topResults = await prisma.typingResult.findMany({
        where: {
          session: {
            isTest: true,
            ...(modeFilter ? { mode: modeFilter } : {}),
          },
        },
        orderBy: { wpm: 'desc' },
        take: 100,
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

    // XP rankings (Global or filtered by users who practiced in that track)
    const topUsers = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        isActive: true,
        OR: [{ deviceId: null }, { username: { not: null } }],
        ...(modeFilter
          ? {
              typingSessions: {
                some: { mode: modeFilter },
              },
            }
          : {}),
      },
      orderBy: { xpPoints: 'desc' },
      take: 100,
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
