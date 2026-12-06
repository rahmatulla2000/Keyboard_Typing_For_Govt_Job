import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, signToken } from '@/lib/auth';
import { successResponse, errorResponse } from '@/lib/api';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, role = 'STUDENT' } = body;

    if (!name || !email || !password) {
      return errorResponse('Name, email and password are required');
    }
    if (password.length < 6) {
      return errorResponse('Password must be at least 6 characters');
    }
    if (!['STUDENT', 'TEACHER', 'INSTITUTION_ADMIN'].includes(role)) {
      return errorResponse('Invalid role');
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return errorResponse('Email already registered', 409);
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role },
      select: { id: true, name: true, email: true, role: true },
    });

    if (role === 'INSTITUTION_ADMIN' && body.institutionName) {
      const slug = body.institutionName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        + '-' + Date.now();

      const inst = await prisma.institution.create({
        data: { name: body.institutionName, nameBn: body.institutionNameBn, slug, ownerId: user.id },
      });

      await prisma.institutionMember.create({
        data: { userId: user.id, institutionId: inst.id, role: 'INSTITUTION_ADMIN' },
      });
    }

    const token = signToken({ userId: user.id, email: user.email, role: user.role as 'STUDENT' | 'TEACHER' | 'INSTITUTION_ADMIN' | 'SUPER_ADMIN', name: user.name });
    return successResponse({ user, token }, 201);
  } catch (error) {
    console.error('Register error:', error);
    return errorResponse('Internal server error', 500);
  }
}
