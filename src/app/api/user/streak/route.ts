import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { resolveUserIdOrDevice, successResponse, errorResponse } from '@/lib/server/api';

// GET /api/user/streak - Daily practice time & 35-day streak calendar
export async function GET(req: NextRequest) {
  try {
    const userId = await resolveUserIdOrDevice(req, false);
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);

    // Build last 35 days (5 weeks)
    const days: Array<{ date: string; practiceSeconds: number; sessionsCount: number }> = [];
    for (let i = 34; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      days.push({
        date: d.toISOString().slice(0, 10),
        practiceSeconds: 0,
        sessionsCount: 0,
      });
    }

    if (!userId) {
      return successResponse({
        todaySeconds: 0,
        totalSeconds: 0,
        streak: 0,
        calendar: days,
      });
    }

    const [activities, user] = await Promise.all([
      prisma.dailyActivity.findMany({
        where: { userId },
        orderBy: { date: 'asc' },
      }),
      prisma.user.findUnique({
        where: { id: userId },
        select: { streak: true },
      }),
    ]);

    const actMap = new Map(activities.map(a => [a.date, a]));
    let totalSeconds = 0;
    for (const a of activities) {
      totalSeconds += a.practiceSeconds;
    }

    const calendar = days.map(day => {
      const found = actMap.get(day.date);
      return found
        ? { date: day.date, practiceSeconds: found.practiceSeconds, sessionsCount: found.sessionsCount }
        : day;
    });

    const todayAct = actMap.get(todayStr);

    return successResponse({
      todaySeconds: todayAct?.practiceSeconds ?? 0,
      totalSeconds,
      streak: user?.streak ?? 0,
      calendar,
    });
  } catch (error) {
    console.error('Streak fetch error:', error);
    return errorResponse('Failed to load streak', 500);
  }
}
