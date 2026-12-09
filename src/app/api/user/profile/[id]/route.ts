import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api';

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

    const [sessions, lessonsCompleted, certificatesCount] = await Promise.all([
      prisma.typingSession.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 30,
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

    const totalSessions = sessions.length;
    const testSessions = sessions.filter(s => s.isTest);
    const avgWpm = totalSessions > 0
      ? Math.round((sessions.reduce((acc, s) => acc + s.wpm, 0) / totalSessions) * 10) / 10
      : 0;
    const bestWpm = totalSessions > 0
      ? Math.round(Math.max(...sessions.map(s => s.wpm)) * 10) / 10
      : 0;
    const avgAccuracy = totalSessions > 0
      ? Math.round((sessions.reduce((acc, s) => acc + s.accuracy, 0) / totalSessions) * 10) / 10
      : 0;
    const bestAccuracy = totalSessions > 0
      ? Math.round(Math.max(...sessions.map(s => s.accuracy)) * 10) / 10
      : 0;
    const totalTime = sessions.reduce((acc, s) => acc + (s.timeSpent || 0), 0);

    return successResponse({
      user,
      stats: {
        totalSessions,
        testCount: testSessions.length,
        avgWpm,
        bestWpm,
        avgAccuracy,
        bestAccuracy,
        totalTime,
        lessonsCompleted,
        certificatesCount,
      },
      recentSessions: sessions.slice(0, 5),
    });
  } catch (error) {
    console.error('Public profile GET error:', error);
    return errorResponse('Failed to load profile', 500);
  }
}
