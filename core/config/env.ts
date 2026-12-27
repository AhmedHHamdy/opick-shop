import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

// Single source of truth for env vars. Validated at dev/build start via next.config.ts.
// Server vars throw if read on the client; client vars must be NEXT_PUBLIC_*.
export const env = createEnv({
  server: {
    AUTH_SECRET: z.string().min(1),
    // Writes the recap on orders. Optional: without it, orders are sent without the recap
    GEMINI_API_KEY: z.string().min(1).optional(),
    // Change it if Google retires the default model
    GEMINI_MODEL: z.string().min(1).default('gemini-3.5-flash-lite'),
  },
  client: {
    NEXT_PUBLIC_BASE_URL: z.url(),
    // Public site origin, used for canonical and Open Graph URLs
    NEXT_PUBLIC_SITE_URL: z.url().default('https://opick.com'),
  },
  shared: {
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  },

  runtimeEnv: {
    AUTH_SECRET: process.env.AUTH_SECRET,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GEMINI_MODEL: process.env.GEMINI_MODEL,
    NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NODE_ENV: process.env.NODE_ENV,
  },

  emptyStringAsUndefined: true,
  // Set SKIP_ENV_VALIDATION=1 for Docker/CI builds or lint without real secrets.
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
});
