import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

import { Prisma } from '../../../generated/prisma/client.ts';
import { ApiError } from '../api/errors.ts';
import { prisma } from '../db/client.ts';

const email = z.string().trim().max(254).pipe(z.email()).transform((value) => value.toLowerCase());
const password = z.string().min(1).max(128);

export const accountCredentialsSchema = z.discriminatedUnion('intent', [
  z.object({ intent: z.literal('sign-in'), email, password }),
  z.object({
    intent: z.literal('register'),
    email,
    password: password.refine((value) => [...value].length >= 15, 'Use at least 15 characters.'),
  }),
]);

type Credentials = z.infer<typeof accountCredentialsSchema>;

export const SESSION_MAX_AGE = 7 * 24 * 60 * 60;

const scryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const keyLength = 32;
const dummyHash = '0'.repeat(32) + ':' + '0'.repeat(keyLength * 2);

async function hashPassword(value: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await deriveKey(value, salt);
  return salt.toString('hex') + ':' + hash.toString('hex');
}

function deriveKey(value: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(value, salt, keyLength, scryptOptions, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

async function matchesPassword(value: string, encoded: string): Promise<boolean> {
  const [salt, expected] = encoded.split(':');
  const hash = await deriveKey(value, Buffer.from(salt, 'hex'));
  return timingSafeEqual(hash, Buffer.from(expected, 'hex'));
}

// A bounded, per-process throttle for the local account flow.
const attemptsByEmail = new Map<string, number>();
let attemptsTotal = 0;
let attemptsResetAt = 0;

function limitAttempts(email: string) {
  const now = Date.now();
  if (now >= attemptsResetAt) {
    attemptsByEmail.clear();
    attemptsTotal = 0;
    attemptsResetAt = now + 60_000;
  }
  const attempts = attemptsByEmail.get(email) ?? 0;
  if (attempts >= 8 || attemptsTotal >= 30) {
    throw new ApiError(429, 'TOO_MANY_REQUESTS', 'Too many attempts. Try again in a minute.');
  }
  attemptsTotal += 1;
  attemptsByEmail.set(email, attempts + 1);
}

function tokenHash(token: string | undefined): string | undefined {
  return token && /^[a-zA-Z0-9_-]{43}$/.test(token)
    ? createHash('sha256').update(token).digest('hex')
    : undefined;
}

export async function readAccountSession(token: string | undefined) {
  const hash = tokenHash(token);
  if (!hash) return null;

  const session = await prisma.accountSession.findUnique({
    where: { tokenHash: hash, expiresAt: { gt: new Date() } },
    select: { account: { select: { email: true } } },
  });
  return session?.account ?? null;
}

export async function removeAccountSession(token: string | undefined) {
  const hash = tokenHash(token);
  if (hash) await prisma.accountSession.deleteMany({ where: { tokenHash: hash } });
}

export async function authenticate(credentials: Credentials, previousToken: string | undefined) {
  limitAttempts(credentials.email);
  const token = randomBytes(32).toString('base64url');
  const session = {
    tokenHash: createHash('sha256').update(token).digest('hex'),
    expiresAt: new Date(Date.now() + SESSION_MAX_AGE * 1000),
  };
  const previousHash = tokenHash(previousToken);

  if (credentials.intent === 'register') {
    const passwordHash = await hashPassword(credentials.password);
    try {
      const account = await prisma.$transaction(async (tx) => {
        const created = await tx.account.create({
          data: { email: credentials.email, passwordHash, sessions: { create: session } },
          select: { email: true },
        });
        if (previousHash) await tx.accountSession.deleteMany({ where: { tokenHash: previousHash } });
        return created;
      });
      return { account, token };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ApiError(409, 'CONFLICT', 'Could not create that account. Try signing in or use another email.');
      }
      throw error;
    }
  }

  const account = await prisma.account.findUnique({
    where: { email: credentials.email },
    select: { id: true, email: true, passwordHash: true },
  });
  const matches = await matchesPassword(credentials.password, account?.passwordHash ?? dummyHash);
  if (!account || !matches) {
    throw new ApiError(401, 'UNAUTHORIZED', 'The email or password is incorrect.');
  }

  await prisma.$transaction(async (tx) => {
    await tx.accountSession.deleteMany({
      where: {
        OR: [
          { accountId: account.id, expiresAt: { lte: new Date() } },
          ...(previousHash ? [{ tokenHash: previousHash }] : []),
        ],
      },
    });
    await tx.accountSession.create({ data: { ...session, accountId: account.id } });
  });

  return { account: { email: account.email }, token };
}

