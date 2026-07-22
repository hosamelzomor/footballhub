import { z } from "zod";

const optionalUrl = z.preprocess(
  (value) => (value === "" || value === undefined ? undefined : value),
  z.string().url().optional(),
);

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters"),
  AUTH_URL: optionalUrl,
  GITHUB_CLIENT_ID: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().optional(),
  ),
  GITHUB_CLIENT_SECRET: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().optional(),
  ),
  GOOGLE_CLIENT_ID: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().optional(),
  ),
  GOOGLE_CLIENT_SECRET: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().optional(),
  ),
  EXTERNAL_API_PROVIDER: z.enum(["api-football", "sportmonks", "mock"]).default("mock"),
  EXTERNAL_API_KEY: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().optional(),
  ),
  EXTERNAL_API_BASE_URL: optionalUrl,
});

const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z.string().default("FootballHub"),
});

function parseEnv<T extends z.ZodTypeAny>(
  schema: T,
  env: Record<string, string | undefined>,
  label: string,
) {
  const result = schema.safeParse(env);
  if (!result.success) {
    const formatted = result.error.flatten().fieldErrors;
    const message = Object.entries(formatted)
      .map(([key, errors]) => `${key}: ${errors?.join(", ")}`)
      .join("\n");
    throw new Error(`Invalid ${label} environment variables:\n${message}`);
  }
  return result.data;
}

const skipValidation = process.env.SKIP_ENV_VALIDATION === "true";

const serverInput = {
  NODE_ENV: process.env.NODE_ENV,
  DATABASE_URL:
    process.env.DATABASE_URL ??
    (skipValidation
      ? "postgresql://postgres:postgres@localhost:5432/worldcup2026?schema=public"
      : undefined),
  AUTH_SECRET:
    process.env.AUTH_SECRET ??
    (skipValidation ? "skip-validation-placeholder-secret-min-32-chars" : undefined),
  AUTH_URL: process.env.AUTH_URL,
  GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  EXTERNAL_API_PROVIDER: process.env.EXTERNAL_API_PROVIDER,
  EXTERNAL_API_KEY: process.env.EXTERNAL_API_KEY,
  EXTERNAL_API_BASE_URL: process.env.EXTERNAL_API_BASE_URL,
};

export const serverEnv = skipValidation
  ? serverSchema.parse(serverInput)
  : parseEnv(serverSchema, serverInput, "server");

export const clientEnv = parseEnv(
  clientSchema,
  {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  },
  "client",
);
