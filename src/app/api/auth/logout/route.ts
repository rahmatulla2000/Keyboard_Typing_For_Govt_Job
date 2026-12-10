import { NextRequest, NextResponse } from 'next/server';
import { successResponse } from '@/lib/server/api';

export async function POST(req: NextRequest) {
  const response = successResponse({ message: 'Logged out successfully' });
  (response as NextResponse).cookies.set('bt_token', '', { maxAge: 0, path: '/' });
  return response;
}
