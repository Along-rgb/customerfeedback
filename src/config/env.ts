import { z } from 'zod';

/**
 * Environment variable schema with Zod validation.
 * NEXT_PUBLIC_ variables are inlined by Next.js at build time.
 */
const envSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z
    .string()
    .min(1, 'NEXT_PUBLIC_API_BASE_URL is required and must not be empty')
    .refine((val) => !val.endsWith('/'), {
      message:
        'NEXT_PUBLIC_API_BASE_URL must not end with a trailing slash (e.g., use /v1 not /v1/)',
    }),
});

type EnvVars = z.infer<typeof envSchema>;

function parseEnv(): EnvVars {
  const raw = {
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  };

  const result = envSchema.safeParse(raw);

  if (!result.success) {
    // Emit warning ONLY on the server to avoid leaking env diagnostics
    // to the browser console (Information Disclosure risk).
    if (typeof window === 'undefined') {
      console.warn('[ENV] Warning: NEXT_PUBLIC_API_BASE_URL is missing, empty, or has a trailing slash.');
    }

    // Safe fallback to prevent runtime crash on the client.
    // Server-side consumers (e.g., API proxy) must explicitly reject empty strings.
    return {
      NEXT_PUBLIC_API_BASE_URL: raw.NEXT_PUBLIC_API_BASE_URL ?? '',
    };
  }

  return result.data;
}

const parsedEnv = parseEnv();

/**
 * Centralized, validated environment configuration.
 * Import this throughout the codebase instead of directly accessing process.env.
 */
export const ENV = {
  API_BASE_URL: parsedEnv.NEXT_PUBLIC_API_BASE_URL,
} as const;

export type EnvConfig = typeof ENV;
