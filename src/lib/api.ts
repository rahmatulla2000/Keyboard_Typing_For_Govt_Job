/**
 * API Response helpers and middleware utilities
 */
import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, TokenPayload, UserRole } from './auth';
import { prisma } from './prisma';

export function successResponse(data: unknown, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export function getTokenFromRequest(req: NextRequest): string | null {
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  const cookie = req.cookies.get('bt_token');
  return cookie?.value ?? null;
}

export function getUserFromRequest(req: NextRequest): TokenPayload | null {
  const token = getTokenFromRequest(req);
  if (!token) return null;
  return verifyToken(token);
}

export function getDeviceIdFromRequest(req: NextRequest): string | null {
  const headerId = req.headers.get('x-device-id');
  if (headerId && headerId.trim().length >= 8) return headerId.trim().slice(0, 100);
  const cookieId = req.cookies.get('bt_device_id')?.value;
  if (cookieId && cookieId.trim().length >= 8) return cookieId.trim().slice(0, 100);
  return null;
}

/**
 * Resolve authenticated userId, or find/create a persistent guest User by deviceId.
 * Allows saving typing progress and future tasks without requiring signup.
 */
export async function resolveUserIdOrDevice(req: NextRequest, createIfMissing = false): Promise<string | null> {
  const user = getUserFromRequest(req);
  if (user) return user.userId;

  const deviceId = getDeviceIdFromRequest(req);
  if (!deviceId) return null;

  const existing = await prisma.user.findUnique({
    where: { deviceId },
    select: { id: true },
  });
  if (existing) return existing.id;
  if (!createIfMissing) return null;

  const created = await prisma.user.create({
    data: {
      deviceId,
      name: 'Guest Learner',
      email: `guest_${deviceId.replace(/[^a-zA-Z0-9_-]/g, '')}@device.local`,
      passwordHash: 'DEVICE_GUEST',
      role: 'STUDENT',
    },
    select: { id: true },
  });
  return created.id;
}

export function requireRole(roles: UserRole[]) {
  return (req: NextRequest): TokenPayload | NextResponse => {
    const user = getUserFromRequest(req);
    if (!user) return errorResponse('Unauthorized', 401);
    if (!roles.includes(user.role)) return errorResponse('Forbidden', 403);
    return user;
  };
}

export function paginate(total: number, page: number, perPage: number) {
  const totalPages = Math.ceil(total / perPage);
  return {
    total,
    page,
    perPage,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}
