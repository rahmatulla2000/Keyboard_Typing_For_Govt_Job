import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getUserFromRequest, successResponse, errorResponse } from '@/lib/server/api';

function requireSuperAdmin(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return { error: errorResponse('Unauthorized', 401), user: null };
  if (user.role !== 'SUPER_ADMIN') return { error: errorResponse('Forbidden: Super Admin only', 403), user: null };
  return { error: null, user };
}

// GET /api/admin/certificates - List all issued certificates
export async function GET(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const certs = await prisma.certificate.findMany({
      orderBy: { issuedAt: 'desc' },
      take: 100,
      include: {
        user: { select: { id: true, name: true, username: true, email: true } },
      },
    });
    return successResponse(certs);
  } catch (error) {
    console.error('Admin certificates GET error:', error);
    return errorResponse('Failed to load certificates', 500);
  }
}

// DELETE /api/admin/certificates - Remove a certificate
export async function DELETE(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const { id } = await req.json();
    if (!id) return errorResponse('Certificate ID is required');
    await prisma.certificate.delete({ where: { id } });
    return successResponse({ deleted: true });
  } catch (error) {
    console.error('Admin certificates DELETE error:', error);
    return errorResponse('Failed to delete certificate', 500);
  }
}
