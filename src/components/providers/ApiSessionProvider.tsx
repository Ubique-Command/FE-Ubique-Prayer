'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { usePrayerFiltersStore } from '@/stores/prayer-posts';
import { setAccessToken } from '@/libs/auth/session';
import styles from './ApiSessionProvider.module.css';

interface Session { userId: number; role: string; expiresAt: number }
const SessionContext = createContext<(Session & { rolePreview: boolean }) | null>(null);
const roles = [ ['member', '셀원'], ['author', '작성자'], ['leader', '셀리더'], ['assistant', '부리더'], ['clergy', '사역자'], ['intercessor', '중보기도팀'] ];

export function useApiSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('API session is required');
  return session;
}
export function ApiSessionProvider({ children }: { children: React.ReactNode }) {
  const client = useQueryClient();
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState('');
  const [switching, setSwitching] = useState(false);
  // TODO(REMOVE_AFTER_BE_ROLE_API): delete the preview toggle after server role APIs are finalized.
  // This only changes frontend display data, never the token or backend permissions.
  const [rolePreview, setRolePreview] = useState(true);
  // TODO(Kakao test access): assume a signed-in synthetic account locally while
  // post-login screens are developed. The BE still validates a real signed JWT.
  // /api/dev-session only serves localhost development; never enable this in production.
  const development = process.env.NODE_ENV === 'development';

  async function chooseRole(role: string) {
    setSwitching(true);
    await client.cancelQueries();
    client.clear(); setAccessToken(null); setSession(null);
    usePrayerFiltersStore.setState({ group: '', feed: 'group', myStatus: 'OPEN', mine: false, selectedCategories: [], term: null, onlyPrayed: false, scrollY: 0 });
    try {
      const response = await fetch(`/api/dev-session?role=${encodeURIComponent(role)}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(response.status === 401 ? '개발용 토큰이 만료됐어요. 토큰을 갱신한 뒤 다시 연결해주세요.' : '개발용 인증을 연결하지 못했어요. 서버 설정을 확인해주세요.');
      const data = await response.json();
      setAccessToken(data.accessToken); setSession({ userId: data.userId, role, expiresAt: data.expiresAt }); setError('');
    } catch (e) { setError(e instanceof Error ? e.message : '인증 연결에 실패했어요.'); }
    finally { setSwitching(false); }
  }
  useEffect(() => {
    if (!development) return;
    let active = true;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/dev-session?role=member', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error(response.status === 401 ? '개발용 토큰이 만료됐어요. 토큰을 갱신한 뒤 다시 연결해주세요.' : '개발용 인증을 연결하지 못했어요. 서버 설정을 확인해주세요.');
        const data = await response.json();
        if (active) { setAccessToken(data.accessToken); setSession({ userId: data.userId, role: 'member', expiresAt: data.expiresAt }); }
      } catch (e) { if (active) setError(e instanceof Error ? e.message : '인증 연결에 실패했어요.'); }
    }
    void load();
    return () => { active = false; controller.abort(); setAccessToken(null); };
  }, [development]);
  useEffect(() => {
    if (!development || !session) return;
    let active = true;
    let pending = false;
    const refresh = async () => {
      if (pending) return;
      pending = true;
      try {
        const response = await fetch(`/api/dev-session?role=${encodeURIComponent(session.role)}`, { cache: 'no-store' });
        if (!response.ok) throw new Error('개발용 인증 자동 갱신에 실패했어요. 다시 연결해주세요.');
        const data = await response.json();
        if (active) {
          setAccessToken(data.accessToken);
          setSession({ userId: data.userId, role: session.role, expiresAt: data.expiresAt });
          setError('');
          void client.invalidateQueries();
        }
      } catch (e) { if (active) setError(e instanceof Error ? e.message : '인증 갱신에 실패했어요.'); }
      finally { pending = false; }
    };
    const checkExpiry = () => { if (Date.now() >= session.expiresAt * 1000 - 30_000) void refresh(); };
    const expired = () => { void refresh(); };
    const timer = setTimeout(checkExpiry, Math.max(0, session.expiresAt * 1000 - Date.now() - 30_000));
    window.addEventListener('focus', checkExpiry);
    window.addEventListener('prayer:authentication-expired', expired);
    return () => { active = false; clearTimeout(timer); window.removeEventListener('focus', checkExpiry); window.removeEventListener('prayer:authentication-expired', expired); };
  }, [client, development, session]);

  if (!pathname.startsWith('/prayer-')) return <>{children}</>;
  if (!development) return <div className={styles.message}>로그인이 필요해요. 소셜 로그인 연결 후 이용할 수 있어요.</div>;
  return <>
    <div className={styles.toolbar}><label>로컬 개발 계정 (로그인 생략) <select aria-label="로컬 개발 계정" value={session?.role ?? 'member'} disabled={switching} onChange={event => void chooseRole(event.target.value)}>{roles.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className={styles.previewToggle}><input type="checkbox" checked={rolePreview} onChange={event => setRolePreview(event.target.checked)} />권한 UI 미리보기 (예시 데이터)</label>
    </div>
    {error ? <div className={styles.message} role="alert"><p>{error}</p><button onClick={() => void chooseRole(session?.role ?? 'member')}>다시 연결</button></div>
      : session ? <SessionContext.Provider value={{ ...session, rolePreview: development && rolePreview }}><div key={`${session.userId}-${rolePreview}`}>{children}</div></SessionContext.Provider>
        : <div className={styles.message} role="status">인증을 연결하고 있어요.</div>}
  </>;
}
