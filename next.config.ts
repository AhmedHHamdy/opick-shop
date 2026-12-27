import './core/config/env'; // validate env vars at dev/build start
import { type NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    agentUpgrade: 'security',
  },
  images: {
    // Elden Ring location images used on the home page
    remotePatterns: [new URL('https://eldenring.fanapis.com/images/**')],
  },
};

const withNextIntl = createNextIntlPlugin('./core/i18n/request.ts');
export default withNextIntl(nextConfig);
