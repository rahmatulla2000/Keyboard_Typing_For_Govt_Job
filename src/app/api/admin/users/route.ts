import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getUserFromRequest, successResponse, errorResponse } from '@/lib/server/api';

function requireSuperAdmin(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return { error: errorResponse('Unauthorized', 401), user: null };
  if (user.role !== 'SUPER_ADMIN') return { error: errorResponse('Forbidden: Super Admin only', 403), user: null };
  return { error: null, user };
}

// GET /api/admin/users?q=&role=
export async function GET(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q')?.trim() ?? '';
    const role = searchParams.get('role')?.trim() ?? '';

    const users = await prisma.user.findMany({
      where: {
        ...(role && role !== 'ALL' ? { role } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: 'insensitive' } },
                { username: { contains: q, mode: 'insensitive' } },
                { email: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        country: true,
        xpPoints: true,
        level: true,
        streak: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: { typingSessions: true, certificates: true },
        },
      },
    });

    return successResponse(users);
  } catch (error) {
    console.error('Admin users GET error:', error);
    return errorResponse('Failed to load users', 500);
  }
}

// PATCH /api/admin/users - Update user role, active status, name, or XP
export async function PATCH(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const { id, name, role, isActive, xpPoints } = await req.json();
    if (!id) return errorResponse('User ID is required');

    const validRoles = ['SUPER_ADMIN', 'INSTITUTION_ADMIN', 'TEACHER', 'STUDENT'];
    if (role !== undefined && !validRoles.includes(role)) {
      return errorResponse('Invalid role');
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(typeof name === 'string' && name.trim() ? { name: name.trim() } : {}),
        ...(role !== undefined ? { role } : {}),
        ...(typeof isActive === 'boolean' ? { isActive } : {}),
        ...(typeof xpPoints === 'number' && xpPoints >= 0
          ? { xpPoints, level: Math.max(1, Math.floor(xpPoints / 100) + 1) }
          : {}),
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        xpPoints: true,
        level: true,
        isActive: true,
      },
    });

    return successResponse(updated);
  } catch (error) {
    console.error('Admin users PATCH error:', error);
    return errorResponse('Failed to update user', 500);
  }
}

// DELETE /api/admin/users - Delete a user account
export async function DELETE(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const { id } = await req.json();
    if (!id) return errorResponse('User ID is required');
    if (id === auth.user!.userId) {
      return errorResponse('You cannot delete your own Super Admin account', 400);
    }

    await prisma.user.delete({ where: { id } });
    return successResponse({ deleted: true });
  } catch (error) {
    console.error('Admin users DELETE error:', error);
    return errorResponse('Failed to delete user', 500);
  }
}
