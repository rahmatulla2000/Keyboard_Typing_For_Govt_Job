import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest, successResponse, errorResponse } from '@/lib/api';

export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return errorResponse('Unauthorized', 401);

  const profile = await prisma.user.findUnique({
    where: { id: user.userId },
    select: {
      id: true, name: true, email: true, role: true,
      avatar: true, bio: true, phone: true,
      preferredMode: true, preferredLanguage: true,
      xpPoints: true, level: true, streak: true,
      lastActiveAt: true, createdAt: true,
      _count: {
        select: {
          lessonProgress: { where: { completed: true } },
          typingSessions: true,
          certificates: true,
        },
      },
    },
  });

  return successResponse(profile);
}

export async function PATCH(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return errorResponse('Unauthorized', 401);

  const body = await req.json();
  const allowedFields = ['name', 'bio', 'phone', 'preferredMode', 'preferredLanguage', 'darkMode', 'avatar'];
  const data: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) data[field] = body[field];
  }

  const updated = await prisma.user.update({
    where: { id: user.userId },
    data,
    select: { id: true, name: true, email: true, role: true, avatar: true, preferredMode: true },
  });

  return successResponse(updated);
}
