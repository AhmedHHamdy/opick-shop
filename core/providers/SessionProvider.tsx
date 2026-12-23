'use client';

import { SessionProvider as NextAuthSessionProvider, useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { setClientAccessToken } from '@/core/lib/http.client';

// Keeps the client api's bearer token in step with the session
function AccessTokenSync() {
  const { data, status } = useSession();

  useEffect(() => {
    if (status !== 'loading') setClientAccessToken(data?.accessToken);
  }, [data?.accessToken, status]);

  return null;
}

export const SessionProvider = ({ children }: { children: React.ReactNode }) => (
  <NextAuthSessionProvider refetchOnWindowFocus={false}>
    <AccessTokenSync />
    {children}
  </NextAuthSessionProvider>
);
