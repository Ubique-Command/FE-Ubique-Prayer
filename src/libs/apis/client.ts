import axios from 'axios';
import { getAccessToken, notifyAuthenticationExpired } from '@/libs/auth/session';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 10_000,
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  // Auth endpoints use their existing signup ticket / refresh cookie contract.
  if (['/api/auth/refresh', '/api/auth/signup', '/api/auth/signup-profile'].includes(config.url ?? ''))
    return config;
  const token =
    getAccessToken() ??
    (typeof window !== 'undefined' ? window.sessionStorage.getItem('ubique_access_token') : null);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.url?.startsWith('/api/prayers')) config.withCredentials = false;
  return config;
});
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) notifyAuthenticationExpired();
    return Promise.reject(error);
  },
);
export function getApiErrorCode(error: unknown): string | undefined {
  return axios.isAxiosError(error) ? error.response?.data?.error?.code : undefined;
}
export function getApiErrorMessage(error: unknown) {
  if (!axios.isAxiosError(error)) return '요청을 처리하지 못했어요. 다시 시도해주세요.';
  if (!error.response) return '서버에 연결하지 못했어요. 연결 상태를 확인해주세요.';
  if (error.response.status === 401) return '로그인이 만료됐어요. 다시 로그인해주세요.';
  if (error.response.status === 404) return '기도제목이 없거나 볼 수 없는 기도제목이에요.';
  if (error.response.status === 403) return '이 작업을 할 수 있는 권한이 없어요.';
  return typeof error.response.data?.error?.message === 'string'
    ? error.response.data.error.message
    : '요청을 처리하지 못했어요. 다시 시도해주세요.';
}
