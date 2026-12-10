import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getUserFromRequest, successResponse, errorResponse } from '@/lib/server/api';

// GET /api/institution - Get institution profile, members, and classes
export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return errorResponse('Unauthorized', 401);
  if (!['INSTITUTION_ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return errorResponse('Forbidden', 403);
  }

  const membership = await prisma.institutionMember.findUnique({
    where: { userId: user.userId },
  });

  const institution = await prisma.institution.findFirst({
    where: membership ? { id: membership.institutionId } : { ownerId: user.userId },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              xpPoints: true,
              level: true,
              isActive: true,
            },
          },
        },
      },
      classes: {
        include: {
          teacher: { select: { id: true, name: true, email: true } },
          _count: { select: { students: true, assignments: true } },
        },
      },
    },
  });

  if (!institution) return errorResponse('Institution not found', 404);

  return successResponse(institution);
}
