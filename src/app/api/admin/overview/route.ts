import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getUserFromRequest, successResponse, errorResponse } from '@/lib/server/api';

// GET /api/admin/overview - Super Admin platform analytics
export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return errorResponse('Unauthorized', 401);
  if (user.role !== 'SUPER_ADMIN') return errorResponse('Forbidden', 403);

  const [
    totalUsers,
    totalInstitutions,
    totalCourses,
    totalLessons,
    totalSessions,
    recentUsers,
    institutions,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.institution.count(),
    prisma.course.count(),
    prisma.lesson.count(),
    prisma.typingSession.count(),
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 15,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        xpPoints: true,
        isActive: true,
        createdAt: true,
      },
    }),
    prisma.institution.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        _count: { select: { members: true, classes: true } },
      },
    }),
  ]);

  return successResponse({
    stats: {
      totalUsers,
      totalInstitutions,
      totalCourses,
      totalLessons,
      totalSessions,
    },
    recentUsers,
    institutions,
  });
}
