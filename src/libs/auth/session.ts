let accessToken: string | null = null;

let tokenSource: 'social' | 'development' = 'social';
export function setAccessToken(token: string | null, source: 'social' | 'development' = 'social') { accessToken = token; tokenSource = source; }
export function getTokenSource() { return tokenSource; }
export function getAccessToken() { return accessToken; }
export function notifyAuthenticationExpired() {
  setAccessToken(null);
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('prayer:authentication-expired'));
}
