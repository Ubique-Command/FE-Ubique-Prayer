let accessToken: string | null = null;

export function setAccessToken(token: string | null) { accessToken = token; }
export function getAccessToken() { return accessToken; }
export function notifyAuthenticationExpired() {
  setAccessToken(null);
  if (typeof window !== 'undefined') {
    window.sessionStorage.removeItem('ubique_access_token');
    window.dispatchEvent(new Event('prayer:authentication-expired'));
  }
}
