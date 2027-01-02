import axios from 'axios';

const signupClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 10_000,
  withCredentials: true,
});

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export type SignupProfile = {
  name: string | null;
  phoneNumber: string | null;
  birth: string | null;
  hasEmail: boolean;
};

export type SignupPayload = {
  signupTicket: string;
  name: string;
  phoneNumber: string;
  birth: string | null;
  unitId: number | null;
  clergy: boolean;
  revision: string;
  consents: string[];
  teamIds: number[];
};

export type AuthTokenResponse = {
  userId: number;
  name: string;
  role: string;
  tokenType: 'Bearer';
  accessToken: string;
  expiresIn: number;
};

export function redirectToKakaoLogin() {
  if (!API_BASE_URL) {
    throw new Error('NEXT_PUBLIC_API_BASE_URL이 설정되지 않았습니다.');
  }

  const loginUrl = new URL('/api/auth/kakao', API_BASE_URL);
  window.location.assign(loginUrl.toString());
}

/** Exchanges a short-lived signup ticket for the Kakao profile held by the backend. */
export async function getSignupProfile(signupTicket: string): Promise<SignupProfile> {
  const response = await signupClient.post<SignupProfile>('/api/auth/signup-profile', {
    signupTicket,
  });
  return response.data;
}

/** Completes membership creation and returns the short-lived service access token. */
export async function completeSignup(payload: SignupPayload): Promise<AuthTokenResponse> {
  const response = await signupClient.post<AuthTokenResponse>('/api/auth/signup', payload);
  return response.data;
}
