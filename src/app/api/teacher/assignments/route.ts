import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getUserFromRequest, successResponse, errorResponse } from '@/lib/server/api';

// POST /api/teacher/assignments - Create a class assignment
export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return errorResponse('Unauthorized', 401);
  if (!['TEACHER', 'INSTITUTION_ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return errorResponse('Forbidden', 403);
  }

  try {
    const { classId, title, description, targetWpm, targetAccuracy, duration, dueDate } = await req.json();
    if (!classId || !title) {
      return errorResponse('Class and title are required');
    }

    const cls = await prisma.class.findUnique({ where: { id: classId } });
    if (!cls || (user.role === 'TEACHER' && cls.teacherId !== user.userId)) {
      return errorResponse('Class not found or unauthorized', 404);
    }

    const assignment = await prisma.assignment.create({
      data: {
        classId,
        createdById: user.userId,
        title,
        description: description ?? null,
        targetWpm: targetWpm ? Number(targetWpm) : null,
        targetAccuracy: targetAccuracy ? Number(targetAccuracy) : null,
        duration: duration ? Number(duration) : null,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });

    return successResponse(assignment, 201);
  } catch (error) {
    console.error('Create assignment error:', error);
    return errorResponse('Failed to create assignment', 500);
  }
}
