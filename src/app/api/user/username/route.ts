import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getUserFromRequest, getDeviceIdFromRequest, successResponse, errorResponse } from '@/lib/server/api';

// GET /api/user/username - Check if current user or deviceId has a unique username
export async function GET(req: NextRequest) {
  try {
    const authUser = getUserFromRequest(req);
    if (authUser) {
      const dbUser = await prisma.user.findUnique({
        where: { id: authUser.userId },
        select: { id: true, name: true, username: true, avatar: true, country: true, countryCode: true, xpPoints: true, level: true },
      });
      return successResponse(dbUser);
    }

    const deviceId = getDeviceIdFromRequest(req);
    if (!deviceId) return successResponse(null);

    const guest = await prisma.user.findUnique({
      where: { deviceId },
      select: { id: true, name: true, username: true, xpPoints: true, level: true },
    });
    return successResponse(guest);
  } catch (error) {
    console.error('Username check error:', error);
    return errorResponse('Failed to check username', 500);
  }
}

// POST /api/user/username - Set or claim a unique username for the current user or deviceId
export async function POST(req: NextRequest) {
  try {
    const { username, name } = await req.json();
    const cleanUsername = String(username ?? '').trim().toLowerCase();

    if (!/^[a-z0-9]{3,24}$/.test(cleanUsername) || !/[a-z]/.test(cleanUsername)) {
      return errorResponse('à¦‡à¦‰à¦œà¦¾à¦°à¦¨à§‡à¦® à§©-à§¨à§ª à¦…à¦•à§à¦·à¦°à§‡à¦° à¦¹à¦¤à§‡ à¦¹à¦¬à§‡ (à¦¶à§à¦§à§ à¦‡à¦‚à¦°à§‡à¦œà¦¿ à¦…à¦•à§à¦·à¦° a-z à¦“ à¦¸à¦‚à¦–à§à¦¯à¦¾ 0-9)');
    }

    const authUser = getUserFromRequest(req);
    const deviceId = getDeviceIdFromRequest(req);

    if (!authUser && !deviceId) {
      return errorResponse('Device ID is required', 400);
    }

    // Resolve current user id (if any)
    let currentUserId: string | null = authUser?.userId ?? null;
    if (!currentUserId && deviceId) {
      const existingByDevice = await prisma.user.findUnique({
        where: { deviceId },
        select: { id: true },
      });
      currentUserId = existingByDevice?.id ?? null;
    }

    // Check uniqueness
    const taken = await prisma.user.findUnique({
      where: { username: cleanUsername },
      select: { id: true },
    });

    if (taken && taken.id !== currentUserId) {
      return errorResponse('à¦à¦‡ à¦‡à¦‰à¦œà¦¾à¦°à¦¨à§‡à¦®à¦Ÿà¦¿ à¦‡à¦¤à¦¿à¦®à¦§à§à¦¯à§‡ à¦¬à§à¦¯à¦¬à¦¹à§ƒà¦¤ à¦¹à¦¯à¦¼à§‡à¦›à§‡à¥¤ à¦…à¦¨à§à¦¯ à¦à¦•à¦Ÿà¦¿ à¦‡à¦‰à¦¨à¦¿à¦• à¦‡à¦‰à¦œà¦¾à¦°à¦¨à§‡à¦® à¦¦à¦¿à¦¨à¥¤', 409);
    }

    if (currentUserId) {
      const updated = await prisma.user.update({
        where: { id: currentUserId },
        data: {
          username: cleanUsername,
          ...(name && String(name).trim() ? { name: String(name).trim() } : {}),
        },
        select: { id: true, name: true, username: true, avatar: true, country: true, countryCode: true, xpPoints: true, level: true },
      });
      return successResponse(updated);
    }

    // Create new guest user bound to this deviceId with unique username
    const created = await prisma.user.create({
      data: {
        deviceId: deviceId!,
        username: cleanUsername,
        name: (name && String(name).trim()) || cleanUsername,
        email: `user_${cleanUsername}_${Date.now()}@device.local`,
        passwordHash: 'DEVICE_GUEST',
        role: 'STUDENT',
      },
      select: { id: true, name: true, username: true, xpPoints: true, level: true },
    });

    return successResponse(created, 201);
  } catch (error) {
    console.error('Set username error:', error);
    return errorResponse('à¦‡à¦‰à¦œà¦¾à¦°à¦¨à§‡à¦® à¦¸à§‡à¦­ à¦•à¦°à¦¤à§‡ à¦¸à¦®à¦¸à§à¦¯à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡', 500);
  }
}
