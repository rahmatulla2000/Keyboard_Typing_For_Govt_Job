import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { verifyPassword, signToken, UserRole } from '@/lib/server/auth';
import { successResponse, errorResponse } from '@/lib/server/api';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return errorResponse('Email and password are required');
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true, name: true, email: true,
        passwordHash: true, role: true, isActive: true,
        avatar: true, xpPoints: true, level: true, preferredMode: true,
      },
    });

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return errorResponse('Invalid email or password', 401);
    }

    if (!user.isActive) {
      return errorResponse('Account is deactivated', 403);
    }

    // Update last active
    await prisma.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() },
    });

    const token = signToken({ userId: user.id, email: user.email, role: user.role as UserRole, name: user.name });

    // Set cookie
    const response = successResponse({
      user: {
        id: user.id, name: user.name, email: user.email,
        role: user.role, avatar: user.avatar,
        xpPoints: user.xpPoints, level: user.level,
        preferredMode: user.preferredMode,
      },
      token,
    });

    (response as NextResponse).cookies.set('bt_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return errorResponse('Internal server error', 500);
  }
}
