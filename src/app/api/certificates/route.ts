import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromRequest, successResponse, errorResponse } from '@/lib/api';

// GET /api/certificates - List user certificates or publicly verify by ?code=
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');

  if (code) {
    const cert = await prisma.certificate.findUnique({
      where: { uniqueCode: code.trim().toUpperCase() },
      include: {
        user: { select: { name: true, email: true } },
      },
    });
    if (!cert) return errorResponse('Certificate not found', 404);
    return successResponse(cert);
  }

  const user = getUserFromRequest(req);
  if (!user) return errorResponse('Unauthorized', 401);

  const certificates = await prisma.certificate.findMany({
    where: { userId: user.userId },
    orderBy: { issuedAt: 'desc' },
  });

  return successResponse(certificates);
}

// POST /api/certificates - Issue & persist a verifiable certificate in the database
export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);

  try {
    const {
      title,
      type = 'speed_test',
      wpm,
      accuracy,
      courseId,
      recipientName,
      mode,
      durationMinutes,
    } = await req.json();

    if (!title) return errorResponse('Certificate title is required');

    const uniqueCode =
      'BT-' +
      Date.now().toString(36).toUpperCase() +
      '-' +
      Math.random().toString(36).substring(2, 6).toUpperCase();

    const resolvedName = (recipientName || user?.name || 'Bangla Typing Candidate').trim();

    const cert = await prisma.certificate.create({
      data: {
        userId: user?.userId ?? null,
        recipientName: resolvedName,
        courseId: courseId ?? null,
        type,
        title,
        mode: mode ?? null,
        durationMinutes: durationMinutes ? Number(durationMinutes) : null,
        wpm: typeof wpm === 'number' ? wpm : null,
        accuracy: typeof accuracy === 'number' ? accuracy : null,
        uniqueCode,
      },
    });

    return successResponse(cert, 201);
  } catch (error) {
    console.error('Certificate error:', error);
    return errorResponse('Failed to issue certificate', 500);
  }
}
