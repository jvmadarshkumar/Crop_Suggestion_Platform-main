import { requestJson } from './apiClient';

export type Account = { email: string };
export type AccountIntent = 'sign-in' | 'register';

type Session = { account: Account | null };

const path = '/api/auth/session';
const requestOptions: RequestInit = {
  credentials: 'include',
  headers: { Accept: 'application/json' },
};

export function readAccountSession() {
  return requestJson<Session>(path, requestOptions);
}

export async function submitCredentials(intent: AccountIntent, email: string, password: string) {
  const { account } = await requestJson<{ account: Account }>(path, {
    ...requestOptions,
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ intent, email, password }),
  });
  return account;
}

export function signOut() {
  return requestJson<Session>(path, { ...requestOptions, method: 'DELETE' });
}

