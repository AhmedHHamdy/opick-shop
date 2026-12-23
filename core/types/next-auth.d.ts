import 'next-auth/jwt';
import { type SessionUser } from './auth';

declare module 'next-auth' {
  // Returned from authorize() — only lives for the sign-in request
  interface User extends SessionUser {
    accessToken: string;
  }
  interface Session {
    user: SessionUser;
    accessToken?: string;
  }
}

declare module 'next-auth/jwt' {
  // Stored encrypted in the httpOnly session cookie
  interface JWT {
    accessToken?: string;
    user?: SessionUser;
  }
}
