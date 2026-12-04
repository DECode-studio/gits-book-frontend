import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl } from '@/lib/server-proxy';

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const { path } = await context.params;

  if (!path || path.length === 0 || path.some((segment) => segment === '..' || segment === '.')) {
    return NextResponse.json(
      { success: false, message: 'Invalid file path', errorCode: 'INVALID_PATH' },
      { status: 400 }
    );
  }

  try {
    const backendRes = await fetch(`${getBackendUrl()}/uploads/${path.join('/')}`, {
      method: 'GET',
      cache: 'no-store',
    });

    if (!backendRes.ok) {
      return new NextResponse(null, { status: backendRes.status });
    }

    const buffer = await backendRes.arrayBuffer();
    const contentType = backendRes.headers.get('content-type') || 'application/octet-stream';

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
