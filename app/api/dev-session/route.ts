import { readFile } from 'node:fs/promises';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
const roles = ['member', 'author', 'leader', 'clergy', 'intercessor'];
export async function GET(request: NextRequest) {
  const host = request.headers.get('host') ?? '';
  const allowedHost = /^(localhost|127\.0\.0\.1):[0-9]+$/.test(host);
  const origin = request.headers.get('origin');
  // This local helper is unavailable in production and refuses cross-site requests.
  if (process.env.NODE_ENV !== 'development' || !process.env.DEV_AUTH_TOKEN_FILE || !allowedHost
      || (origin && origin !== `http://${host}`) || request.headers.get('sec-fetch-site') === 'cross-site') {
    return new NextResponse(null, { status: 404 });
  }
  const role = request.nextUrl.searchParams.get('role') ?? 'member';
  if (!roles.includes(role)) return new NextResponse(null, { status: 400 });
  try {
    const stored = JSON.parse(await readFile(process.env.DEV_AUTH_TOKEN_FILE, 'utf8'));
    const user = stored.users?.[role];
    if (typeof user?.accessToken !== 'string' || !Number.isSafeInteger(user.userId)
        || typeof stored.expiresAt !== 'number' || stored.expiresAt * 1000 <= Date.now()) {
      return NextResponse.json({ message: '개발용 토큰을 갱신해주세요.' }, { status: 401 });
    }
    return NextResponse.json({ accessToken: user.accessToken, userId: user.userId, role, expiresAt: stored.expiresAt },
      { headers: { 'Cache-Control': 'no-store, private', 'Vary': 'Origin' } });
  } catch {
    return NextResponse.json({ message: '개발용 인증 파일을 준비해주세요.' }, { status: 503 });
  }
}
