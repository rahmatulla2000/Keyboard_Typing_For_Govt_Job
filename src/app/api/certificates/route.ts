import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getUserFromRequest, resolveUserIdOrDevice, successResponse, errorResponse } from '@/lib/server/api';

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

  const userId = await resolveUserIdOrDevice(req, false);
  if (!userId) return errorResponse('Unauthorized', 401);

  const allCerts = await prisma.certificate.findMany({
    where: { userId },
    include: {
      user: { select: { name: true, email: true } },
    },
    orderBy: [{ wpm: 'desc' }, { issuedAt: 'desc' }],
  });

  // Keep at most 1 best Bangla ('speed_test') + 1 best English ('speed_test_en') certificate per user
  const bestByType = new Map<string, (typeof allCerts)[number]>();
  for (const c of allCerts) {
    if (!bestByType.has(c.type)) {
      bestByType.set(c.type, c);
    }
  }

  return successResponse(Array.from(bestByType.values()));
}

// POST /api/certificates - Issue & persist a verifiable certificate in the database
export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);
  const resolvedUserId = await resolveUserIdOrDevice(req, true);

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

    if (!['speed_test', 'speed_test_en'].includes(type)) {
      return errorResponse('à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦¶à§à¦§à§à¦®à¦¾à¦¤à§à¦° à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦Ÿà§‡à¦¸à§à¦Ÿà§‡à¦° à¦œà¦¨à§à¦¯ à¦ªà§à¦°à¦¦à¦¾à¦¨ à¦•à¦°à¦¾ à¦¹à¦¯à¦¼', 400);
    }

    if (typeof wpm !== 'number' || wpm < 20) {
      return errorResponse('à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦ªà§‡à¦¤à§‡ à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦Ÿà§‡à¦¸à§à¦Ÿà§‡ à¦•à¦®à¦ªà¦•à§à¦·à§‡ à§¨à§¦ WPM à¦—à¦¤à¦¿ à¦¥à¦¾à¦•à¦¤à§‡ à¦¹à¦¬à§‡', 400);
    }

    if (!durationMinutes || Number(durationMinutes) < 5) {
      return errorResponse('à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦ªà§‡à¦¤à§‡ à¦•à¦®à¦ªà¦•à§à¦·à§‡ à§« à¦®à¦¿à¦¨à¦¿à¦Ÿà§‡à¦° à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦Ÿà§‡à¦¸à§à¦Ÿ à¦¸à¦®à§à¦ªà¦¨à§à¦¨ à¦•à¦°à¦¤à§‡ à¦¹à¦¬à§‡', 400);
    }

    const uniqueCode =
      'BT-' +
      Date.now().toString(36).toUpperCase() +
      '-' +
      Math.random().toString(36).substring(2, 6).toUpperCase();

    const ownerId = resolvedUserId ?? user?.userId ?? null;

    const dbUser = ownerId
      ? await prisma.user.findUnique({
          where: { id: ownerId },
          select: { name: true, username: true },
        })
      : null;

    const resolvedName = (
      (recipientName && String(recipientName).trim()) ||
      dbUser?.name ||
      dbUser?.username ||
      user?.name ||
      (mode === 'ENGLISH' ? 'English Typing Candidate' : 'Bangla Typing Candidate')
    ).trim();

    // Enforce max 1 best certificate in Bangla ('speed_test') + 1 best in English ('speed_test_en') per user
    if (ownerId) {
      const existing = await prisma.certificate.findFirst({
        where: { userId: ownerId, type },
        orderBy: [{ wpm: 'desc' }, { accuracy: 'desc' }],
      });

      if (existing) {
        // Remove any older duplicate rows for the same user & language track to keep DB lean
        await prisma.certificate.deleteMany({
          where: { userId: ownerId, type, id: { not: existing.id } },
        });

        const prevWpm = existing.wpm ?? 0;
        const prevAcc = existing.accuracy ?? 0;
        const isBetter = wpm > prevWpm || (wpm === prevWpm && (accuracy ?? 0) > prevAcc);

        if (isBetter) {
          // Update in-place: keep the exact same uniqueCode validation number
          const updated = await prisma.certificate.update({
            where: { id: existing.id },
            data: {
              recipientName: resolvedName,
              title,
              mode: mode ?? existing.mode,
              durationMinutes: durationMinutes ? Number(durationMinutes) : existing.durationMinutes,
              wpm,
              accuracy: typeof accuracy === 'number' ? accuracy : existing.accuracy,
              issuedAt: new Date(),
            },
          });
          return successResponse({ ...updated, status: 'updated_best' }, 200);
        }

        return successResponse({ ...existing, status: 'kept_best' }, 200);
      }
    }

    const cert = await prisma.certificate.create({
      data: {
        userId: ownerId,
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

    return successResponse({ ...cert, status: 'created' }, 201);
  } catch (error) {
    console.error('Certificate error:', error);
    return errorResponse('Failed to issue certificate', 500);
  }
}
