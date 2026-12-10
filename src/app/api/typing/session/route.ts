import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { resolveUserIdOrDevice, successResponse, errorResponse } from '@/lib/server/api';
import { calculateXP } from '@/lib/typing/typing-utils';

// POST /api/typing/session - Save a completed typing session (supports logged-in OR deviceId guest)
export async function POST(req: NextRequest) {
  const userId = await resolveUserIdOrDevice(req, true);
  if (!userId) return errorResponse('Unauthorized or missing device ID', 401);

  try {
    const body = await req.json();
    const {
      passageId,
      lessonId,
      screenIndex,
      totalScreens,
      mode,
      duration,
      timeSpent,
      wpm,
      cpm,
      accuracy,
      correct,
      incorrect,
      backspaces,
      isTest,
    } = body;

    if (!mode || !['AVRO', 'BIJOY', 'ENGLISH'].includes(mode)) {
      return errorResponse('Invalid typing mode');
    }
    if (typeof wpm !== 'number' || typeof accuracy !== 'number') {
      return errorResponse('Invalid stats');
    }

    const session = await prisma.typingSession.create({
      data: {
        userId,
        passageId: passageId ?? null,
        lessonId: lessonId ?? null,
        mode,
        duration: duration ?? 60,
        timeSpent: timeSpent ?? 0,
        wpm,
        cpm: cpm ?? 0,
        accuracy,
        correct: correct ?? 0,
        incorrect: incorrect ?? 0,
        backspaces: backspaces ?? 0,
        isTest: isTest ?? false,
        isComplete: true,
      },
    });

    const prevBest = await prisma.typingResult.findFirst({
      where: { userId },
      orderBy: { wpm: 'desc' },
    });
    const isPersonalBest = !prevBest || wpm > prevBest.wpm;

    const xpEarned = calculateXP(wpm, accuracy, timeSpent ?? 60);

    const result = await prisma.typingResult.create({
      data: {
        sessionId: session.id,
        userId,
        wpm,
        accuracy,
        xpEarned,
        isPersonalBest,
      },
    });

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        xpPoints: { increment: xpEarned },
        lastActiveAt: new Date(),
      },
      select: { xpPoints: true },
    });

    // Track daily practice time & streak in DailyActivity
    const todayStr = new Date().toISOString().slice(0, 10);
    const addedSeconds = Math.max(1, Number(timeSpent) || 0);
    await prisma.dailyActivity.upsert({
      where: { userId_date: { userId, date: todayStr } },
      update: {
        practiceSeconds: { increment: addedSeconds },
        sessionsCount: { increment: 1 },
      },
      create: {
        userId,
        date: todayStr,
        practiceSeconds: addedSeconds,
        sessionsCount: 1,
      },
    });

    // Recalculate consecutive streak ending today
    const recentDays = await prisma.dailyActivity.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 60,
      select: { date: true },
    });
    const dateSet = new Set(recentDays.map(d => d.date));
    let currentStreak = 0;
    const cursor = new Date();
    while (dateSet.has(cursor.toISOString().slice(0, 10))) {
      currentStreak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    await prisma.user.update({
      where: { id: userId },
      data: { streak: currentStreak },
    });

    if (lessonId) {
      const existing = await prisma.lessonProgress.findUnique({
        where: { userId_lessonId: { userId, lessonId } },
      });

      let screensArr: number[] = [];
      try {
        if (existing?.completedScreens) screensArr = JSON.parse(existing.completedScreens);
      } catch {
        screensArr = [];
      }
      if (typeof screenIndex === 'number' && !screensArr.includes(screenIndex)) {
        screensArr.push(screenIndex);
      }

      const allScreensDone =
        typeof totalScreens === 'number' && totalScreens > 0
          ? screensArr.length >= totalScreens
          : accuracy >= 70;

      const isCompleted = existing?.completed || (allScreensDone && accuracy >= 70);

      await prisma.lessonProgress.upsert({
        where: { userId_lessonId: { userId, lessonId } },
        update: {
          attempts: { increment: 1 },
          timeSpent: { increment: timeSpent ?? 0 },
          completedScreens: JSON.stringify(screensArr),
          bestWpm: existing?.bestWpm ? Math.max(existing.bestWpm, wpm) : wpm,
          bestAccuracy: existing?.bestAccuracy ? Math.max(existing.bestAccuracy, accuracy) : accuracy,
          completed: isCompleted,
          completedAt: isCompleted && !existing?.completedAt ? new Date() : existing?.completedAt,
        },
        create: {
          userId,
          lessonId,
          attempts: 1,
          timeSpent: timeSpent ?? 0,
          completedScreens: JSON.stringify(screensArr),
          bestWpm: wpm,
          bestAccuracy: accuracy,
          completed: isCompleted,
          completedAt: isCompleted ? new Date() : null,
        },
      });
    }

    return successResponse({ session, result, xpEarned, totalXp: updatedUser.xpPoints, isPersonalBest }, 201);
  } catch (error) {
    console.error('Session save error:', error);
    return errorResponse('Failed to save session', 500);
  }
}

// GET /api/typing/session - Get user's or device's recent sessions
export async function GET(req: NextRequest) {
  const userId = await resolveUserIdOrDevice(req, false);
  if (!userId) return successResponse([]);

  const sessions = await prisma.typingSession.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: { result: true },
  });

  return successResponse(sessions);
}
