import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { successResponse, errorResponse } from '@/lib/server/api';

// GET /api/user/profile/[id] - Public profile lookup by username or userId
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const key = decodeURIComponent(id).trim();
    if (!key) return errorResponse('Profile ID is required', 400);

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username: key.toLowerCase() }, { id: key }],
      },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        bio: true,
        country: true,
        countryCode: true,
        xpPoints: true,
        level: true,
        streak: true,
        createdAt: true,
      },
    });

    if (!user) return errorResponse('Profile not found', 404);

    const [sessionAgg, testCount, recentSessions, lessonsCompleted, certificatesCount] = await Promise.all([
      prisma.typingSession.aggregate({
        where: { userId: user.id },
        _count: { _all: true },
        _avg: { wpm: true, accuracy: true },
        _max: { wpm: true, accuracy: true },
        _sum: { timeSpent: true },
      }),
      prisma.typingSession.count({ where: { userId: user.id, isTest: true } }),
      prisma.typingSession.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          mode: true,
          isTest: true,
          wpm: true,
          accuracy: true,
          timeSpent: true,
          createdAt: true,
        },
      }),
      prisma.lessonProgress.count({ where: { userId: user.id, completed: true } }),
      prisma.certificate.count({ where: { userId: user.id } }),
    ]);

    const totalSessions = sessionAgg._count._all;
    const avgWpm = totalSessions > 0
      ? Math.round((sessionAgg._avg.wpm ?? 0) * 10) / 10
      : 0;
    const bestWpm = totalSessions > 0
      ? Math.round((sessionAgg._max.wpm ?? 0) * 10) / 10
      : 0;
    const avgAccuracy = totalSessions > 0
      ? Math.round((sessionAgg._avg.accuracy ?? 0) * 10) / 10
      : 0;
    const bestAccuracy = totalSessions > 0
      ? Math.round((sessionAgg._max.accuracy ?? 0) * 10) / 10
      : 0;
    const totalTime = sessionAgg._sum.timeSpent ?? 0;

    return successResponse({
      user,
      stats: {
        totalSessions,
        testCount,
        avgWpm,
        bestWpm,
        avgAccuracy,
        bestAccuracy,
        totalTime,
        lessonsCompleted,
        certificatesCount,
      },
      recentSessions,
    });
  } catch (error) {
    console.error('Public profile GET error:', error);
    return errorResponse('Failed to load profile', 500);
  }
}
