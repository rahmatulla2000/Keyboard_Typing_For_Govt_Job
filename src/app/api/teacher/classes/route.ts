import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getUserFromRequest, successResponse, errorResponse } from '@/lib/server/api';
import { generateEnrollCode } from '@/lib/server/auth';

// GET /api/teacher/classes - List classes owned by teacher
export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return errorResponse('Unauthorized', 401);
  if (!['TEACHER', 'INSTITUTION_ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return errorResponse('Forbidden', 403);
  }

  const classes = await prisma.class.findMany({
    where: user.role === 'SUPER_ADMIN' ? {} : { teacherId: user.userId },
    orderBy: { createdAt: 'desc' },
    include: {
      students: {
        include: {
          student: {
            select: {
              id: true,
              name: true,
              email: true,
              xpPoints: true,
              level: true,
              typingResults: {
                orderBy: { wpm: 'desc' },
                take: 1,
                select: { wpm: true, accuracy: true },
              },
            },
          },
        },
      },
      assignments: {
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { submissions: true } },
        },
      },
    },
  });

  return successResponse(classes);
}

// POST /api/teacher/classes - Create a new class
export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return errorResponse('Unauthorized', 401);
  if (!['TEACHER', 'INSTITUTION_ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return errorResponse('Forbidden', 403);
  }

  try {
    const { name, description } = await req.json();
    if (!name) return errorResponse('Class name is required');

    const membership = await prisma.institutionMember.findUnique({
      where: { userId: user.userId },
    });

    const newClass = await prisma.class.create({
      data: {
        name,
        description: description ?? null,
        enrollCode: generateEnrollCode(),
        teacherId: user.userId,
        institutionId: membership?.institutionId ?? null,
      },
    });

    return successResponse(newClass, 201);
  } catch (error) {
    console.error('Create class error:', error);
    return errorResponse('Failed to create class', 500);
  }
}
