import { NextRequest, NextResponse } from 'next/server';
import {
  clearAuthCookie,
  getBackendUrl,
  getTokenFromRequestCookies,
} from '@/lib/server-proxy';

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function forwardRequest(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  if (!path || path.length === 0 || path.some((segment) => segment === '..' || segment === '.')) {
    return NextResponse.json(
      {
        success: false,
        message: 'Invalid proxy path',
        errorCode: 'INVALID_PATH',
      },
      { status: 400 }
    );
  }

  const token = await getTokenFromRequestCookies();
  if (!token) {
    return NextResponse.json(
      {
        success: false,
        message: 'Authentication required',
        errorCode: 'UNAUTHORIZED',
      },
      { status: 401 }
    );
  }

  const targetUrl = new URL(`${getBackendUrl()}/api/v1/${path.join('/')}`);
  request.nextUrl.searchParams.forEach((value, key) => {
    targetUrl.searchParams.append(key, value);
  });

  const headers = new Headers();
  headers.set('Authorization', `Bearer ${token}`);

  const contentType = request.headers.get('content-type');
  if (contentType) {
    headers.set('Content-Type', contentType);
  }

  const hasBody = !['GET', 'HEAD'].includes(request.method.toUpperCase());
  const bodyBuffer = hasBody ? await request.arrayBuffer() : undefined;

  try {
    const backendRes = await fetch(targetUrl.toString(), {
      method: request.method,
      headers,
      body: hasBody && bodyBuffer && bodyBuffer.byteLength > 0 ? bodyBuffer : undefined,
      cache: 'no-store',
    });

    const responseContentType = backendRes.headers.get('content-type') || 'application/json';
    const rawBody = await backendRes.arrayBuffer();

    const response = new NextResponse(rawBody, {
      status: backendRes.status,
      headers: {
        'Content-Type': responseContentType,
      },
    });

    if (backendRes.status === 401) {
      clearAuthCookie(response, request);
    }

    return response;
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Backend service is unavailable',
        errorCode: 'PROXY_ERROR',
      },
      { status: 502 }
    );
  }
}

export const GET = forwardRequest;
export const POST = forwardRequest;
export const PUT = forwardRequest;
export const PATCH = forwardRequest;
export const DELETE = forwardRequest;
