'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { isAxiosError } from 'axios';
import { usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useBoard } from '@/stores/prayer-posts';
import { setAccessToken } from '@/libs/auth/session';
import { apiClient } from '@/libs/apis/client';

import styles from './ApiSessionProvider.module.css';

interface Session {
  userId: number;
  role: string;
  expiresAt: number;
  source: 'social' | 'development';
}
const SessionContext = createContext<Session | null>(null);
const roles = [
  ['member', '셀원'],
  ['author', '작성자'],
  ['leader', '셀리더'],
  ['assistant', '부리더'],
  ['clergy', '사역자'],
  ['intercessor', '중보기도팀'],
];
export function useApiSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('API session is required');
  return session;
}
export function ApiSessionProvider({ children }: { children: React.ReactNode }) {
  const client = useQueryClient();
  const pathname = usePathname();
  const prayerPage = pathname.startsWith('/prayer-');
  const development = process.env.NODE_ENV === 'development';
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState('');
  const [switching, setSwitching] = useState(false);
  const renewing = useRef(false);

  async function chooseRole(role: string) {
    if (!development) return;
    setSwitching(true);
    await client.cancelQueries();
    client.clear();
    setAccessToken(null);
    setSession(null);
    useBoard.getState().reset();
    window.sessionStorage.setItem('ubique_dev', role);
    try {
      const response = await fetch(`/api/dev-session?role=${encodeURIComponent(role)}`, {
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('개발용 인증을 연결하지 못했어요. 로컬 설정을 확인해주세요.');
      const data = await response.json();
      setAccessToken(data.accessToken, 'development');
      setSession({ userId: data.userId, role, expiresAt: data.expiresAt, source: 'development' });
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : '인증 연결에 실패했어요.');
    } finally {
      setSwitching(false);
    }
  }

  useEffect(() => {
    if (!prayerPage) return;
    let active = true;
    const controller = new AbortController();
    async function load() {
      try {
        const fragment = new URLSearchParams(window.location.hash.slice(1));
        const incoming = fragment.get('accessToken');
        if (incoming) {
          useBoard.getState().reset();
          client.clear();
          window.sessionStorage.removeItem('ubique_dev');
          window.sessionStorage.setItem('ubique_access_token', incoming);
          fragment.delete('accessToken');
          const url = new URL(window.location.href);
          url.searchParams.delete('dev');
          url.hash = fragment.toString();
          window.history.replaceState(null, '', url.pathname + url.search + url.hash);
        }
        const explicitDev =
          development && !incoming && new URLSearchParams(window.location.search).get('dev') === '1';
        if (explicitDev) {
          window.sessionStorage.removeItem('ubique_access_token');
          window.sessionStorage.setItem('ubique_dev', 'member');
          window.history.replaceState(null, '', window.location.pathname);
        }
        const devRole = development && window.sessionStorage.getItem('ubique_dev');
        const token = window.sessionStorage.getItem('ubique_access_token');
        if (token && !explicitDev) {
          setAccessToken(token, 'social');
          let response;
          let expiresAt = Date.now() / 1000 + 15 * 60;
          try {
            response = await apiClient.get('/api/prayers/options', { signal: controller.signal });
          } catch (e) {
            if (!isAxiosError(e) || e.response?.status !== 401 || !active) throw e;
            const renewed = await apiClient.post('/api/auth/refresh', undefined, {
              signal: controller.signal,
            });
            if (!active) return;
            window.sessionStorage.setItem('ubique_access_token', renewed.data.accessToken);
            setAccessToken(renewed.data.accessToken, 'social');
            expiresAt = Date.now() / 1000 + renewed.data.expiresIn;
            response = await apiClient.get('/api/prayers/options', { signal: controller.signal });
          }
          const viewer = response.data.data.viewer;
          if (active) {
            setSession({ userId: viewer.userId, role: viewer.navigationRole, expiresAt, source: 'social' });
            setError('');
          }
        } else if (devRole) {
          const response = await fetch('/api/dev-session?role=' + encodeURIComponent(devRole), {
            cache: 'no-store',
            signal: controller.signal,
          });
          if (!response.ok) throw new Error('개발용 인증을 연결하지 못했어요. 로컬 설정을 확인해주세요.');
          const data = await response.json();
          if (active) {
            setAccessToken(data.accessToken, 'development');
            setSession({
              userId: data.userId,
              role: devRole,
              expiresAt: data.expiresAt,
              source: 'development',
            });
            setError('');
          }
        } else window.location.replace('/');
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : '인증 연결에 실패했어요.');
      }
    }
    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [client, development, prayerPage]);

  useEffect(() => {
    if (!session) return;
    let active = true;
    const refresh = async () => {
      if (renewing.current) return;
      renewing.current = true;
      try {
        if (session.source === 'development') {
          const response = await fetch(`/api/dev-session?role=${encodeURIComponent(session.role)}`, {
            cache: 'no-store',
          });
          if (!response.ok) throw new Error('개발용 인증 갱신에 실패했어요. 다시 연결해주세요.');
          const data = await response.json();
          if (active) {
            setAccessToken(data.accessToken, 'development');
            setSession({ ...session, expiresAt: data.expiresAt });
          }
        } else {
          const response = await apiClient.post('/api/auth/refresh');
          const data = response.data;
          if (active) {
            window.sessionStorage.setItem('ubique_access_token', data.accessToken);
            setAccessToken(data.accessToken, 'social');
            setSession({ ...session, expiresAt: Date.now() / 1000 + data.expiresIn });
          }
        }
        if (active) {
          setError('');
          void client.invalidateQueries();
        }
      } catch {
        if (active) {
          if (session.source === 'social') {
            window.sessionStorage.removeItem('ubique_access_token');
            setAccessToken(null);
          }
          setError('인증을 갱신하지 못했어요. 다시 로그인하거나 연결해주세요.');
        }
      } finally {
        renewing.current = false;
      }
    };
    const checkExpiry = () => {
      if (Date.now() >= session.expiresAt * 1000 - 30_000) void refresh();
    };
    const timer = setTimeout(checkExpiry, Math.max(0, session.expiresAt * 1000 - Date.now() - 30_000));
    const expired = () => {
      void refresh();
    };
    window.addEventListener('focus', checkExpiry);
    window.addEventListener('prayer:authentication-expired', expired);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener('focus', checkExpiry);
      window.removeEventListener('prayer:authentication-expired', expired);
    };
  }, [client, session]);

  if (!prayerPage) return <>{children}</>;
  const local = development && session?.source === 'development';
  return (
    <>
      {local && (
        <div className={styles.toolbar}>
          <label>
            개발 계정{' '}
            <select
              aria-label="로컬 개발 계정"
              value={session.role}
              disabled={switching}
              onChange={(event) => void chooseRole(event.target.value)}
            >
              {roles.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {error ? (
        <div className={styles.message} role="alert">
          <p>{error}</p>
          {local ? (
            <button onClick={() => void chooseRole(session.role)}>다시 연결</button>
          ) : (
            <Link href="/">로그인 화면으로</Link>
          )}
        </div>
      ) : session ? (
        <SessionContext.Provider value={session}>
          <div key={session.userId}>{children}</div>
        </SessionContext.Provider>
      ) : (
        <div className={styles.message} role="status">
          인증을 연결하고 있어요.
        </div>
      )}
    </>
  );
}
