import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl, setAuthCookie } from '@/lib/server-proxy';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const backendRes = await fetch(`${getBackendUrl()}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });

    const json = await backendRes.json();

    if (!backendRes.ok || !json?.data?.token) {
      return NextResponse.json(json, { status: backendRes.status });
    }

    const { user, token, expiresAt } = json.data;
    const response = NextResponse.json(
      {
        success: true,
        message: json.message || 'User registered successfully',
        data: { user },
      },
      { status: 201 }
    );

    setAuthCookie(response, token, request, expiresAt);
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
