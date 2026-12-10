import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { resolveUserIdOrDevice, successResponse, errorResponse } from '@/lib/server/api';

function countryNameFromCode(code: string): string {
  try {
    const dn = new Intl.DisplayNames(['en'], { type: 'region' });
    return dn.of(code.toUpperCase()) || code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

function isPrivateOrLocalIp(ip: string): boolean {
  const clean = ip.replace(/^::ffff:/, '').trim();
  return (
    !clean ||
    clean === '127.0.0.1' ||
    clean === '::1' ||
    clean.startsWith('10.') ||
    clean.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(clean)
  );
}

async function detectCountryFromRequest(req: NextRequest): Promise<{ country: string; countryCode: string } | null> {
  // 1. Check Netlify / Cloudflare / Vercel geo headers first
  const nfGeo = req.headers.get('x-nf-geo');
  if (nfGeo) {
    try {
      const decoded = nfGeo.trim().startsWith('{') ? nfGeo : Buffer.from(nfGeo, 'base64').toString('utf8');
      const parsed = JSON.parse(decoded);
      const code = parsed?.country?.code;
      const name = parsed?.country?.name;
      if (code) {
        return {
          countryCode: String(code).toUpperCase(),
          country: String(name || countryNameFromCode(code)),
        };
      }
    } catch {
      // ignore malformed header
    }
  }

  const headerCode =
    req.headers.get('x-vercel-ip-country') ||
    req.headers.get('cf-ipcountry') ||
    req.headers.get('x-country-code');

  if (headerCode && headerCode !== 'XX' && /^[a-z]{2}$/i.test(headerCode.trim())) {
    const code = headerCode.trim().toUpperCase();
    return { countryCode: code, country: countryNameFromCode(code) };
  }

  // 2. Fallback to IP geolocation API (supports both deployed public IP and local dev ISP IP)
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const realIp = req.headers.get('x-real-ip')?.trim();
  const clientIp = forwarded || realIp || '';
  const targetUrl =
    clientIp && !isPrivateOrLocalIp(clientIp)
      ? `https://ipapi.co/${encodeURIComponent(clientIp)}/json/`
      : 'https://ipapi.co/json/';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(targetUrl, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data?.country_name && data?.country_code) {
        return {
          country: String(data.country_name),
          countryCode: String(data.country_code).toUpperCase(),
        };
      }
    }
  } catch {
    // ignore timeout / network error
  }

  return null;
}

// GET /api/user/profile - Fetch user profile, IP-detected country, typing stats & recent history
export async function GET(req: NextRequest) {
  try {
    const userId = await resolveUserIdOrDevice(req, false);
    if (!userId) return errorResponse('Profile not found', 404);

    const { searchParams } = new URL(req.url);
    const refreshGeo = searchParams.get('refreshGeo') === '1';

    let user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        bio: true,
        country: true,
        countryCode: true,
        xpPoints: true,
        level: true,
        streak: true,
        createdAt: true,
        lastActiveAt: true,
      },
    });

    if (!user) return errorResponse('User not found', 404);

    // Auto-detect country from IP if not saved yet (or explicitly refreshed)
    if (!user.country || !user.countryCode || refreshGeo) {
      const geo = await detectCountryFromRequest(req);
      if (geo) {
        user = await prisma.user.update({
          where: { id: userId },
          data: { country: geo.country, countryCode: geo.countryCode },
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
            bio: true,
            country: true,
            countryCode: true,
            xpPoints: true,
            level: true,
            streak: true,
            createdAt: true,
            lastActiveAt: true,
          },
        });
      }
    }

    const [sessionAgg, testCount, recentSessions, lessonsCompleted, certificatesCount] = await Promise.all([
      prisma.typingSession.aggregate({
        where: { userId },
        _count: { _all: true },
        _avg: { wpm: true, accuracy: true },
        _max: { wpm: true, accuracy: true },
        _sum: { timeSpent: true },
      }),
      prisma.typingSession.count({ where: { userId, isTest: true } }),
      prisma.typingSession.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          mode: true,
          isTest: true,
          wpm: true,
          accuracy: true,
          duration: true,
          timeSpent: true,
          createdAt: true,
        },
      }),
      prisma.lessonProgress.count({ where: { userId, completed: true } }),
      prisma.certificate.count({ where: { userId } }),
    ]);

    const totalSessions = sessionAgg._count._all;
    const avgWpm = totalSessions > 0
      ? Math.round((sessionAgg._avg.wpm ?? 0) * 10) / 10
      : 0;
    const bestWpm = totalSessions > 0
      ? Math.round((sessionAgg._max.wpm ?? 0) * 10) / 10
      : 0;
    const avgAccuracy = totalSessions > 0
      ? Math.round((sessionAgg._avg.accuracy ?? 0) * 10) / 10
      : 0;
    const bestAccuracy = totalSessions > 0
      ? Math.round((sessionAgg._max.accuracy ?? 0) * 10) / 10
      : 0;
    const totalTime = sessionAgg._sum.timeSpent ?? 0;

    return successResponse({
      user,
      stats: {
        totalSessions,
        testCount,
        avgWpm,
        bestWpm,
        avgAccuracy,
        bestAccuracy,
        totalTime,
        lessonsCompleted,
        certificatesCount,
      },
      recentSessions,
    });
  } catch (error) {
    console.error('Profile GET error:', error);
    return errorResponse('Failed to load profile', 500);
  }
}

// PATCH /api/user/profile - Update user picture (avatar), name, username, or bio
export async function PATCH(req: NextRequest) {
  try {
    const userId = await resolveUserIdOrDevice(req, true);
    if (!userId) return errorResponse('Unauthorized', 401);

    const body = await req.json();
    const { name, username, avatar, bio } = body;

    const updateData: {
      name?: string;
      username?: string;
      avatar?: string | null;
      bio?: string | null;
    } = {};

    if (typeof name === 'string' && name.trim()) {
      updateData.name = name.trim().slice(0, 80);
    }

    if (typeof bio === 'string') {
      updateData.bio = bio.trim().slice(0, 240) || null;
    }

    if (avatar === null || avatar === '') {
      updateData.avatar = null;
    } else if (typeof avatar === 'string') {
      if (!avatar.startsWith('data:image/') && !avatar.startsWith('https://')) {
        return errorResponse('Invalid image format');
      }
      if (avatar.length > 750000) {
        return errorResponse('Image is too large (max ~500KB)');
      }
      updateData.avatar = avatar;
    }

    if (typeof username === 'string' && username.trim()) {
      const clean = username.trim().toLowerCase();
      if (!/^[a-z0-9]{3,24}$/.test(clean) || !/[a-z]/.test(clean)) {
        return errorResponse('Username must be 3-24 characters (letters a-z and numbers 0-9 only)');
      }
      const existing = await prisma.user.findUnique({
        where: { username: clean },
        select: { id: true },
      });
      if (existing && existing.id !== userId) {
        return errorResponse('This username is already taken', 409);
      }
      updateData.username = clean;
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        bio: true,
        country: true,
        countryCode: true,
        xpPoints: true,
        level: true,
        streak: true,
      },
    });

    return successResponse(updated);
  } catch (error) {
    console.error('Profile PATCH error:', error);
    return errorResponse('Failed to update profile', 500);
  }
}
