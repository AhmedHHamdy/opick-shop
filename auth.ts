import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { verifyWithBackend } from '@/core/auth/backend';
import { signInSchema } from '@/core/auth/schemas';
import { env } from '@/core/config/env';
import { type SessionUser } from '@/core/types/auth';

// Flow: signIn('credentials', { token }) → authorize() → Zod validation
//       → POST /auth/me → backend verifies → NextAuth creates the session
export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: env.AUTH_SECRET,
  providers: [
    Credentials({
      credentials: { token: {} },
      async authorize(credentials) {
        const parsed = signInSchema.safeParse(credentials);
        if (!parsed.success) return null;

        try {
          const verified = await verifyWithBackend(parsed.data.token);
          if (!verified) return null;
          return { ...verified.user, accessToken: verified.token };
        } catch (error) {
          console.error('[auth] backend verification failed', error);
          return null;
        }
      },
    }),
  ],
  pages: { signIn: '/signin' },
  session: {
    strategy: 'jwt', // encrypted, httpOnly cookie
    // maxAge: 60 * 60 * 24 * 7, // 7 days — keep it <= your backend token lifetime
  },
  trustHost: true,
  callbacks: {
    async jwt({ token, user, trigger }) {
      // First sign-in: split the user from the backend token
      if (user) {
        const { accessToken, ...sessionUser } = user;
        token.user = sessionUser as SessionUser; // shape guaranteed by authorize()
        token.accessToken = accessToken;
      }

      // useSession().update(): never trust the client payload,
      // re-fetch the real user from the backend instead
      if (trigger === 'update' && token.accessToken) {
        try {
          const verified = await verifyWithBackend(token.accessToken);
          if (!verified) return null; // token revoked/expired → sign out
          token.user = verified.user;
          token.accessToken = verified.token;
        } catch (error) {
          // Backend unreachable: keep the current session rather than logging the user out
          console.error('[auth] session refresh failed', error);
        }
      }

      return token;
    },
    session({ session, token }) {
      // Expose the user and backend access token to the browser session
      if (token.user) session.user = { ...session.user, ...token.user };
      session.accessToken = token.accessToken;
      return session;
    },
  },
});
