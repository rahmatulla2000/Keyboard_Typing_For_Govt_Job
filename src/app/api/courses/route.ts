import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { resolveUserIdOrDevice, successResponse, errorResponse } from '@/lib/server/api';

// GET /api/courses - List published courses filtered by ?track=bn|en
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const track = searchParams.get('track')?.toLowerCase();
    const languageFilter = track === 'en' ? { language: 'en' } : track === 'bn' ? { language: 'bn' } : {};

    const userId = await resolveUserIdOrDevice(req, false);

    if (!userId) {
      const courses = await prisma.course.findMany({
        where: { isPublished: true, ...languageFilter },
        orderBy: { order: 'asc' },
        include: {
          lessons: {
            where: { isPublished: true },
            orderBy: { order: 'asc' },
          },
        },
      });
      return successResponse(courses);
    }

    const [courses, sessionAggs] = await Promise.all([
      prisma.course.findMany({
        where: { isPublished: true, ...languageFilter },
        orderBy: { order: 'asc' },
        include: {
          lessons: {
            where: { isPublished: true },
            orderBy: { order: 'asc' },
            include: {
              progress: {
                where: { userId },
              },
            },
          },
        },
      }),
      prisma.typingSession.groupBy({
        by: ['lessonId'],
        where: {
          userId,
          lessonId: { not: null },
        },
        _avg: {
          wpm: true,
          accuracy: true,
        },
        _sum: {
          timeSpent: true,
        },
        _count: {
          id: true,
        },
      }),
    ]);

    const avgMap = new Map<string, { avgWpm: number; avgAccuracy: number; totalTime: number; sessionCount: number }>();
    for (const row of sessionAggs) {
      if (row.lessonId) {
        avgMap.set(row.lessonId, {
          avgWpm: Math.round(row._avg.wpm ?? 0),
          avgAccuracy: Math.round(row._avg.accuracy ?? 0),
          totalTime: row._sum.timeSpent ?? 0,
          sessionCount: row._count.id,
        });
      }
    }

    const enriched = courses.map(course => ({
      ...course,
      lessons: course.lessons.map(lesson => {
        const stats = avgMap.get(lesson.id);
        let completedScreens: number[] = [];
        try {
          if (lesson.progress[0]?.completedScreens) {
            completedScreens = JSON.parse(lesson.progress[0].completedScreens);
          }
        } catch {
          completedScreens = [];
        }
        return {
          ...lesson,
          avgWpm: stats?.avgWpm ?? Math.round(lesson.progress[0]?.bestWpm ?? 0),
          avgAccuracy: stats?.avgAccuracy ?? Math.round(lesson.progress[0]?.bestAccuracy ?? 0),
          totalTime: stats?.totalTime ?? lesson.progress[0]?.timeSpent ?? 0,
          sessionCount: stats?.sessionCount ?? 0,
          completedScreens,
        };
      }),
    }));

    return successResponse(enriched);
  } catch (error) {
    console.error('Courses fetch error:', error);
    const msg = error instanceof Error ? error.message : 'Failed to load courses';
    return errorResponse(`Failed to load courses: ${msg}`, 500);
  }
}
