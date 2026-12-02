import { connection, NextResponse, type NextRequest } from 'next/server';

import { isApiError, ValidationError } from '@/lib/api/errors';
import { jsonError, jsonOk, noStore, toErrorResponse } from '@/lib/api/response';
import { parseJsonBody } from '@/lib/api/validation';
import {
  accountCredentialsSchema,
  authenticate,
  readAccountSession,
  removeAccountSession,
  SESSION_MAX_AGE,
} from '@/lib/services/accountService';

const SESSION_COOKIE = 'krishi_session';

function sessionResponse(account: { email: string } | null, token = '', status = 200) {
  const response = NextResponse.json({ success: true, data: { account } }, { status });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/auth',
    maxAge: token ? SESSION_MAX_AGE : 0,
  });
  return noStore(response);
}

function authErrorResponse(error: unknown): Response {
  if (isApiError(error)) return noStore(toErrorResponse(error));

  console.error('[auth] Request failed:', error instanceof Error ? error.name : 'Unknown error');
  return noStore(jsonError(500, 'INTERNAL_ERROR', 'The account request failed. Please try again.'));
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    const account = await readAccountSession(request.cookies.get(SESSION_COOKIE)?.value);
    return noStore(jsonOk({ account }));
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    // Cross-origin browser writes must use JSON, so they pass the CORS preflight.
    const contentType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
    if (contentType !== 'application/json') {
      throw new ValidationError('Send credentials as JSON.');
    }
    const input = await parseJsonBody(accountCredentialsSchema, request);
    const { account, token } = await authenticate(input, request.cookies.get(SESSION_COOKIE)?.value);
    return sessionResponse(account, token, input.intent === 'register' ? 201 : 200);
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await removeAccountSession(request.cookies.get(SESSION_COOKIE)?.value);
    return sessionResponse(null);
  } catch (error) {
    return authErrorResponse(error);
  }
}

