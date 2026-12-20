import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { readFile } from 'node:fs/promises';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
const run = promisify(execFile);
let renewal: Promise<void> | undefined;
const roles = ['member', 'author', 'leader', 'clergy', 'intercessor', 'assistant'];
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
    const tokenFile = resolve(process.env.DEV_AUTH_TOKEN_FILE);
    const readTokens = async () => JSON.parse(await readFile(tokenFile, 'utf8'));
    let stored;
    try { stored = await readTokens(); } catch { stored = null; }
    if (!stored || typeof stored.expiresAt !== 'number' || stored.expiresAt * 1000 <= Date.now() + 60_000) {
      // Local sibling checkout only; no script path or arguments come from the request.
      const backend = resolve(process.cwd(), '../BE-Ubique-Prayer');
      if (tokenFile !== resolve(backend, '.local/tokens.json')) throw new Error('Unsupported local token path');
      renewal ??= run('python3', [resolve(backend, 'scripts/dev-token.py')], {
        cwd: backend, timeout: 15_000, maxBuffer: 4096,
      }).then(() => undefined).finally(() => { renewal = undefined; });
      await renewal;
      stored = await readTokens();
    }
    const user = stored.users?.[role];
    if (typeof user?.accessToken !== 'string' || !Number.isSafeInteger(user.userId)
        || typeof stored.expiresAt !== 'number' || stored.expiresAt * 1000 <= Date.now()) {
      return NextResponse.json({ message: '개발용 토큰을 갱신해주세요.' }, { status: 401 });
    }
    return NextResponse.json({ accessToken: user.accessToken, userId: user.userId, role, expiresAt: stored.expiresAt },
      { headers: { 'Cache-Control': 'no-store, private', 'Vary': 'Origin' } });
  } catch {
    return NextResponse.json({ message: '개발용 인증 자동 갱신에 실패했어요. 로컬 BE 설정을 확인해주세요.' }, { status: 503 });
  }
}
