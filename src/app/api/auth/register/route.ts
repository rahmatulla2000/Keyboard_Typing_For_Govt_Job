import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { hashPassword, signToken } from '@/lib/server/auth';
import { successResponse, errorResponse } from '@/lib/server/api';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, username, email, password, role = 'STUDENT' } = body;

    if (!name || !username || !email || !password) {
      return errorResponse('Name, username, email and password are required');
    }

    const cleanUsername = String(username).trim().toLowerCase();
    if (!/^[a-z0-9]{3,24}$/.test(cleanUsername) || !/[a-z]/.test(cleanUsername)) {
      return errorResponse('Username must be 3-24 characters (English letters and numbers only)');
    }

    const cleanEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) || cleanEmail.endsWith('.local')) {
      return errorResponse('Please enter a valid email address');
    }

    if (password.length < 6) {
      return errorResponse('Password must be at least 6 characters');
    }
    if (!['STUDENT', 'TEACHER', 'INSTITUTION_ADMIN'].includes(role)) {
      return errorResponse('Invalid role');
    }

    const [existingEmail, existingUsername] = await Promise.all([
      prisma.user.findUnique({ where: { email: cleanEmail } }),
      prisma.user.findUnique({ where: { username: cleanUsername } }),
    ]);

    if (existingEmail) {
      return errorResponse('Email already registered', 409);
    }
    if (existingUsername) {
      return errorResponse('Username is already taken. Please choose another unique username.', 409);
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: { name, username: cleanUsername, email: cleanEmail, passwordHash, role },
      select: { id: true, name: true, username: true, email: true, role: true },
    });

    if (role === 'INSTITUTION_ADMIN' && body.institutionName) {
      const slug =
        body.institutionName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') +
        '-' +
        Date.now();

      const inst = await prisma.institution.create({
        data: { name: body.institutionName, nameBn: body.institutionNameBn, slug, ownerId: user.id },
      });

      await prisma.institutionMember.create({
        data: { userId: user.id, institutionId: inst.id, role: 'INSTITUTION_ADMIN' },
      });
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role as 'STUDENT' | 'TEACHER' | 'INSTITUTION_ADMIN' | 'SUPER_ADMIN',
      name: user.name,
    });
    return successResponse({ user, token }, 201);
  } catch (error) {
    console.error('Register error:', error);
    return errorResponse('Internal server error', 500);
  }
}
