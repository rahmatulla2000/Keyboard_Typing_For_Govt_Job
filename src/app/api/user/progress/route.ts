import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { resolveUserIdOrDevice, successResponse, errorResponse } from '@/lib/server/api';
import { generateLessonScreens } from '@/lib/typing/lesson-screens';

// GET /api/user/progress?track=bn|en&days=30|90|180
export async function GET(req: NextRequest) {
  try {
    const userId = await resolveUserIdOrDevice(req, false);
    const { searchParams } = new URL(req.url);
    const trackParam = searchParams.get('track')?.toLowerCase();
    const isEn = trackParam === 'en';
    const language = isEn ? 'en' : 'bn';
    const modeFilter = isEn ? ['ENGLISH'] : ['AVRO', 'BIJOY'];
    const daysParam = Number(searchParams.get('days'));
    const days = [30, 90, 180].includes(daysParam) ? daysParam : 180;

    const courses = await prisma.course.findMany({
      where: { isPublished: true, language },
      orderBy: { order: 'asc' },
      include: {
        lessons: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            title: true,
            titleBn: true,
            slug: true,
            content: true,
            screensJson: true,
            order: true,
          },
        },
      },
    });

    if (!userId) {
      return successResponse({
        performance: {
          xpPoints: 0,
          level: 1,
          streak: 0,
          avgWpm: 0,
          avgAccuracy: 0,
          totalTimeSeconds: 0,
          todaySeconds: 0,
          dailyGoalSeconds: 900,
        },
        dailyActivities: [],
        weeklyPerformance: [],
        units: courses.map(c => ({
          id: c.id,
          title: c.title,
          titleBn: c.titleBn,
          language: c.language,
          avgWpm: 0,
          avgAccuracy: 0,
          lessons: c.lessons.map(l => ({
            id: l.id,
            title: l.title,
            titleBn: l.titleBn,
            completionPercent: 0,
            avgWpm: 0,
            avgAccuracy: 0,
            totalTime: 0,
          })),
        })),
      });
    }

    const since = new Date();
    since.setDate(since.getDate() - days);

    const [user, activities, sessions, lessonProgressList] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { xpPoints: true, level: true, streak: true },
      }),
      prisma.dailyActivity.findMany({
        where: { userId },
        orderBy: { date: 'asc' },
      }),
      prisma.typingSession.findMany({
        where: {
          userId,
          mode: { in: modeFilter },
          createdAt: { gte: since },
        },
        orderBy: { createdAt: 'asc' },
        select: {
          lessonId: true,
          wpm: true,
          accuracy: true,
          correct: true,
          timeSpent: true,
          createdAt: true,
        },
      }),
      prisma.lessonProgress.findMany({
        where: { userId },
        select: {
          lessonId: true,
          completed: true,
          completedScreens: true,
          bestWpm: true,
          bestAccuracy: true,
          timeSpent: true,
        },
      }),
    ]);

    const todayStr = new Date().toISOString().slice(0, 10);
    const todayAct = activities.find(a => a.date === todayStr);

    const totalSessions = sessions.length;
    const avgWpm = totalSessions > 0
      ? Math.round(sessions.reduce((sum, s) => sum + s.wpm, 0) / totalSessions)
      : 0;
    const avgAccuracy = totalSessions > 0
      ? Math.round(sessions.reduce((sum, s) => sum + s.accuracy, 0) / totalSessions)
      : 0;
    const totalTimeSeconds = sessions.reduce((sum, s) => sum + (s.timeSpent || 0), 0);

    // Group sessions by week (Sunday-start) for Weekly Performance chart
    const weekMap = new Map<string, { wpms: number[]; accs: number[]; correctChars: number; time: number }>();
    for (const s of sessions) {
      const d = new Date(s.createdAt);
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const key = weekStart.toISOString().slice(0, 10);
      const cur = weekMap.get(key) ?? { wpms: [], accs: [], correctChars: 0, time: 0 };
      cur.wpms.push(s.wpm);
      cur.accs.push(s.accuracy);
      cur.correctChars += s.correct || 0;
      cur.time += s.timeSpent || 0;
      weekMap.set(key, cur);
    }

    const weeklyPerformance = Array.from(weekMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([weekStart, val]) => ({
        weekStart,
        avgWpm: Math.round(val.wpms.reduce((a, b) => a + b, 0) / val.wpms.length),
        avgAccuracy: Math.round(val.accs.reduce((a, b) => a + b, 0) / val.accs.length),
        wordsTyped: Math.round(val.correctChars / 5),
        timeSpent: val.time,
      }));

    // Build per-lesson stats
    const lessonSessionMap = new Map<string, { wpms: number[]; accs: number[]; time: number }>();
    for (const s of sessions) {
      if (!s.lessonId) continue;
      const cur = lessonSessionMap.get(s.lessonId) ?? { wpms: [], accs: [], time: 0 };
      cur.wpms.push(s.wpm);
      cur.accs.push(s.accuracy);
      cur.time += s.timeSpent || 0;
      lessonSessionMap.set(s.lessonId, cur);
    }

    const progressMap = new Map(lessonProgressList.map(p => [p.lessonId, p]));

    const units = courses.map(c => {
      const unitLessons = c.lessons.map(l => {
        const prog = progressMap.get(l.id);
        const sess = lessonSessionMap.get(l.id);
        const totalScreens = Math.max(1, generateLessonScreens(l.content, l.slug, c.language === 'en', l.screensJson).length);
        let doneScreensCount = 0;
        if (prog?.completedScreens) {
          try {
            const parsed = JSON.parse(prog.completedScreens);
            if (Array.isArray(parsed)) doneScreensCount = parsed.length;
          } catch {
            doneScreensCount = 0;
          }
        }
        const completionPercent = prog?.completed
          ? 100
          : Math.min(100, Math.round((doneScreensCount / totalScreens) * 100));

        const lWpm = sess?.wpms.length
          ? Math.round(sess.wpms.reduce((a, b) => a + b, 0) / sess.wpms.length)
          : Math.round(prog?.bestWpm ?? 0);
        const lAcc = sess?.accs.length
          ? Math.round(sess.accs.reduce((a, b) => a + b, 0) / sess.accs.length)
          : Math.round(prog?.bestAccuracy ?? 0);
        const lTime = sess?.time || prog?.timeSpent || 0;

        return {
          id: l.id,
          title: l.title,
          titleBn: l.titleBn,
          completionPercent,
          avgWpm: lWpm,
          avgAccuracy: lAcc,
          totalTime: lTime,
        };
      });

      const activeLessons = unitLessons.filter(l => l.avgWpm > 0);
      const unitAvgWpm = activeLessons.length
        ? Math.round(activeLessons.reduce((a, b) => a + b.avgWpm, 0) / activeLessons.length)
        : 0;
      const unitAvgAcc = activeLessons.length
        ? Math.round(activeLessons.reduce((a, b) => a + b.avgAccuracy, 0) / activeLessons.length)
        : 0;

      return {
        id: c.id,
        title: c.title,
        titleBn: c.titleBn,
        language: c.language,
        avgWpm: unitAvgWpm,
        avgAccuracy: unitAvgAcc,
        lessons: unitLessons,
      };
    });

    return successResponse({
      performance: {
        xpPoints: user?.xpPoints ?? 0,
        level: user?.level ?? 1,
        streak: user?.streak ?? 0,
        avgWpm,
        avgAccuracy,
        totalTimeSeconds,
        todaySeconds: todayAct?.practiceSeconds ?? 0,
        dailyGoalSeconds: 900,
      },
      dailyActivities: activities,
      weeklyPerformance,
      units,
    });
  } catch (error) {
    console.error('Progress API error:', error);
    return errorResponse('Failed to load progress', 500);
  }
}
