import { z } from 'zod';

// What the client is allowed to send to signIn('credentials', ...).
// Only the backend token — never user data (the client could forge it).
export const signInSchema = z.object({
  token: z.string().trim().min(1).max(4096),
});

// Unknown keys are stripped, so only these fields ever reach the session.
// Add any extra fields your API returns here (and in AuthUser).
export const authUserSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(String),
  name: z.string(),
  email: z.string(),
  phone: z
    .string()
    .nullish()
    .transform(v => v ?? ''),
  avatar: z
    .string()
    .nullish()
    .transform(v => v ?? ''),
});

// Response of POST /auth/me. `token` is optional: if the backend rotates the
// token it is used, otherwise the token the client sent is kept.
export const meResponseSchema = z.object({
  status: z.boolean(),
  message: z.string().optional(),
  data: z
    .object({
      user: authUserSchema,
      token: z.string().min(1).optional(),
    })
    .nullable(),
});
