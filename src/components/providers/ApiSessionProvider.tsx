'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { usePrayerFiltersStore } from '@/stores/prayer-posts';
import { setAccessToken } from '@/libs/auth/session';
import { AdminLoginHotspot } from '@/components/features/admin-login/AdminLoginHotspot';
import styles from './ApiSessionProvider.module.css';

interface Session { userId: number; role: string }
const SessionContext = createContext<Session | null>(null);
const roles = [ ['member', '셀원'], ['author', '작성자'], ['leader', '리더'], ['clergy', '사역자'], ['intercessor', '중보기도팀'] ];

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
  const development = process.env.NODE_ENV === 'development';

  async function chooseRole(role: string) {
    setSwitching(true);
    await client.cancelQueries();
    client.clear(); setAccessToken(null); setSession(null);
    usePrayerFiltersStore.setState({ group: '', mine: false, selectedCategories: [], term: null, onlyPrayed: false, scrollY: 0 });
    try {
      const response = await fetch(`/api/dev-session?role=${encodeURIComponent(role)}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(response.status === 401 ? '개발용 토큰이 만료됐어요. 토큰을 갱신한 뒤 다시 연결해주세요.' : '개발용 인증을 연결하지 못했어요. 서버 설정을 확인해주세요.');
      const data = await response.json();
      setAccessToken(data.accessToken); setSession({ userId: data.userId, role }); setError('');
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
        if (active) { setAccessToken(data.accessToken); setSession({ userId: data.userId, role: 'member' }); }
      } catch (e) { if (active) setError(e instanceof Error ? e.message : '인증 연결에 실패했어요.'); }
    }
    void load();
    return () => { active = false; controller.abort(); setAccessToken(null); };
  }, [development]);
  useEffect(() => {
    const expired = () => { void client.cancelQueries(); client.clear(); setSession(null); setError('로그인이 만료됐어요. 다시 연결해주세요.'); };
    window.addEventListener('prayer:authentication-expired', expired);
    return () => window.removeEventListener('prayer:authentication-expired', expired);
  }, [client]);

  if (!pathname.startsWith('/prayer-')) return <>{children}</>;
  if (!development) return <>
    {pathname === '/prayer-posts' && <div className={styles.toolbarRow}><AdminLoginHotspot /></div>}
    <div className={styles.message}>로그인이 필요해요. 소셜 로그인 연결 후 이용할 수 있어요.</div>
  </>;
  return <>
    <div className={styles.toolbarRow}>{pathname === '/prayer-posts' && <AdminLoginHotspot />}<div className={styles.toolbar}><label>로컬 개발 계정 <select aria-label="로컬 개발 계정" value={session?.role ?? 'member'} disabled={switching} onChange={event => void chooseRole(event.target.value)}>{roles.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div></div>
    {error ? <div className={styles.message} role="alert"><p>{error}</p><button onClick={() => void chooseRole(session?.role ?? 'member')}>다시 연결</button></div>
      : session ? <SessionContext.Provider value={session}><div key={session.userId}>{children}</div></SessionContext.Provider>
        : <div className={styles.message} role="status">인증을 연결하고 있어요.</div>}
  </>;
}
