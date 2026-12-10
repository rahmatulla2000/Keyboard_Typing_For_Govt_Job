import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getUserFromRequest, resolveUserIdOrDevice, successResponse, errorResponse } from '@/lib/server/api';

// GET /api/support - Super Admin gets all messages; User/Device gets their own messages
export async function GET(req: NextRequest) {
  try {
    const authUser = getUserFromRequest(req);
    if (authUser?.role === 'SUPER_ADMIN') {
      const messages = await prisma.supportMessage.findMany({
        orderBy: [{ createdAt: 'desc' }],
        take: 100,
        include: {
          user: { select: { id: true, name: true, username: true, email: true } },
        },
      });
      return successResponse(messages);
    }

    const userId = await resolveUserIdOrDevice(req, false);
    if (!userId) return successResponse([]);

    const messages = await prisma.supportMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return successResponse(messages);
  } catch (error) {
    console.error('Support GET error:', error);
    return errorResponse('Failed to load support messages', 500);
  }
}

// POST /api/support - User sends a support message to Admin
export async function POST(req: NextRequest) {
  try {
    const userId = await resolveUserIdOrDevice(req, true);
    const { subject, message, senderName, senderEmail } = await req.json();

    if (!subject?.trim() || !message?.trim()) {
      return errorResponse('Subject and message are required');
    }

    const dbUser = userId
      ? await prisma.user.findUnique({
          where: { id: userId },
          select: { name: true, username: true, email: true },
        })
      : null;

    const resolvedName =
      (senderName && String(senderName).trim()) ||
      dbUser?.name ||
      dbUser?.username ||
      'Typing User';

    const resolvedEmail =
      (senderEmail && String(senderEmail).trim()) ||
      (dbUser?.email && !dbUser.email.endsWith('@device.local') ? dbUser.email : null);

    const created = await prisma.supportMessage.create({
      data: {
        userId: userId ?? null,
        senderName: resolvedName.slice(0, 80),
        senderEmail: resolvedEmail?.slice(0, 120) ?? null,
        subject: String(subject).trim().slice(0, 150),
        message: String(message).trim().slice(0, 2000),
        status: 'OPEN',
      },
    });

    return successResponse(created, 201);
  } catch (error) {
    console.error('Support POST error:', error);
    return errorResponse('Failed to send message', 500);
  }
}

// PATCH /api/support - Super Admin replies or updates status
export async function PATCH(req: NextRequest) {
  const authUser = getUserFromRequest(req);
  if (!authUser) return errorResponse('Unauthorized', 401);
  if (authUser.role !== 'SUPER_ADMIN') return errorResponse('Forbidden', 403);

  try {
    const { id, adminReply, status } = await req.json();
    if (!id) return errorResponse('Message ID is required');

    const updated = await prisma.supportMessage.update({
      where: { id },
      data: {
        ...(adminReply !== undefined ? { adminReply: String(adminReply).trim(), repliedAt: new Date() } : {}),
        ...(status && ['OPEN', 'REPLIED', 'CLOSED'].includes(status) ? { status } : adminReply ? { status: 'REPLIED' } : {}),
      },
    });

    return successResponse(updated);
  } catch (error) {
    console.error('Support PATCH error:', error);
    return errorResponse('Failed to update support message', 500);
  }
}

// DELETE /api/support - Super Admin deletes a message
export async function DELETE(req: NextRequest) {
  const authUser = getUserFromRequest(req);
  if (!authUser) return errorResponse('Unauthorized', 401);
  if (authUser.role !== 'SUPER_ADMIN') return errorResponse('Forbidden', 403);

  try {
    const { id } = await req.json();
    if (!id) return errorResponse('Message ID is required');
    await prisma.supportMessage.delete({ where: { id } });
    return successResponse({ deleted: true });
  } catch (error) {
    console.error('Support DELETE error:', error);
    return errorResponse('Failed to delete message', 500);
  }
}
