import { NextRequest, NextResponse } from 'next/server';
import {
  clearAuthCookie,
  getBackendUrl,
  getTokenFromRequestCookies,
} from '@/lib/server-proxy';

export async function POST(request: NextRequest) {
  const token = await getTokenFromRequestCookies();

  if (token) {
    try {
      await fetch(`${getBackendUrl()}/api/v1/auth/logout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });
    } catch {
      // Clear local cookie even if backend logout call fails
    }
  }

  const response = NextResponse.json(
    {
      success: true,
      message: 'Logged out successfully',
      data: null,
    },
    { status: 200 }
  );

  clearAuthCookie(response, request);
  return response;
}
