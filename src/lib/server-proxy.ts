import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export function getBackendUrl(): string {
  const url = process.env.BACKEND_API_URL || 'http://localhost:4000';
  return url.replace(/\/+$/, '');
}

export function getAuthCookieName(): string {
  return process.env.AUTH_COOKIE_NAME || 'gits_book_token';
}

function isHttpsRequest(request?: NextRequest): boolean {
  if (!request) return false;
  const forwardedProto = request.headers.get('x-forwarded-proto');
  if (forwardedProto) {
    return forwardedProto.split(',')[0].trim() === 'https';
  }
  return request.nextUrl.protocol === 'https:';
}

export function setAuthCookie(
  response: NextResponse,
  token: string,
  request?: NextRequest,
  expiresAtIso?: string
): void {
  const expires = expiresAtIso ? new Date(expiresAtIso) : undefined;
  response.cookies.set({
    name: getAuthCookieName(),
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(request),
    path: '/',
    ...(expires && !Number.isNaN(expires.getTime())
      ? { expires }
      : { maxAge: 60 * 60 * 24 }),
  });
}

export function clearAuthCookie(response: NextResponse, request?: NextRequest): void {
  response.cookies.set({
    name: getAuthCookieName(),
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(request),
    path: '/',
    maxAge: 0,
  });
}

export async function getTokenFromRequestCookies(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(getAuthCookieName())?.value;
}
