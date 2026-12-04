import { NextRequest, NextResponse } from 'next/server';
import {
  clearAuthCookie,
  getBackendUrl,
  getTokenFromRequestCookies,
} from '@/lib/server-proxy';

export async function GET(request: NextRequest) {
  const token = await getTokenFromRequestCookies();

  if (!token) {
    return NextResponse.json(
      {
        success: false,
        message: 'Not authenticated',
        errorCode: 'UNAUTHORIZED',
      },
      { status: 401 }
    );
  }

  try {
    const backendRes = await fetch(`${getBackendUrl()}/api/v1/auth/me`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    const json = await backendRes.json();
    const response = NextResponse.json(json, { status: backendRes.status });

    if (backendRes.status === 401) {
      clearAuthCookie(response, request);
    }

    return response;
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Unable to reach authentication service',
        errorCode: 'PROXY_ERROR',
      },
      { status: 502 }
    );
  }
}
