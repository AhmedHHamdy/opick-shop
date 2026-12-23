import { type SessionUser } from '@/core/types/auth';
import { env } from '../config/env';
import { meResponseSchema } from './schemas';

export interface VerifiedSession {
  user: SessionUser;
  token: string;
}

// Asks the backend who owns this token.
// - returns the verified user + token on success
// - returns null when the backend rejects the token (4xx / status: false / bad shape)
// - throws when the backend is unreachable or errors (5xx), so callers can tell
//   "invalid token" apart from "backend down"
export async function verifyWithBackend(token: string): Promise<VerifiedSession | null> {
  const baseUrl = env.NEXT_PUBLIC_BASE_URL;

  const res = await fetch(`${baseUrl}/auth/me`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  });

  if (res.status >= 400 && res.status < 500) return null;
  if (!res.ok) throw new Error(`Auth backend responded with ${res.status}`);

  const parsed = meResponseSchema.safeParse(await res.json().catch(() => null));
  if (!parsed.success || !parsed.data.status || !parsed.data.data) return null;

  return { user: parsed.data.data.user, token: parsed.data.data.token ?? token };
}
