import fs from "node:fs";
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const SECRET_FILE_KEYS = ["DB_PASSWORD", "JWT_SECRET"] as const;

export const resolveSecretEnv = (sourceEnv: NodeJS.ProcessEnv): NodeJS.ProcessEnv => {
  const resolved: NodeJS.ProcessEnv = { ...sourceEnv };
  for (const key of SECRET_FILE_KEYS) {
    const filePath = resolved[`${key}_FILE`];
    if (filePath && !resolved[key] && fs.existsSync(filePath)) {
      resolved[key] = fs.readFileSync(filePath, "utf8").trim();
    }
  }
  return resolved;
};

const optionalUrl = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().url().optional()
);

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(5000),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  DB_HOST: z.string().default("localhost"),
  DB_PORT: z.coerce.number().default(3306),
  DB_USER: z.string().default("root"),
  DB_PASSWORD: z.string().default(""),
  DB_NAME: z.string().default("axon_dashboard_db"),
  CLASSICMODELS_DB_NAME: z.string().default("classicmodels"),
  DB_CONNECTION_LIMIT: z.coerce.number().default(10),
  JWT_SECRET: z.string().min(16).default("axon_default_secret_key_minimum_16_chars"),
  JWT_EXPIRES_IN: z.string().default("1d"),
  OIDC_ISSUER: optionalUrl,
  OIDC_PUBLIC_ISSUER: optionalUrl,
  OIDC_AUDIENCE: z.string().optional(),
  OIDC_JWKS_URI: optionalUrl,
  OIDC_CLIENT_ID: z.string().default("axon-frontend"),
});

export const parseEnvConfig = (sourceEnv: NodeJS.ProcessEnv = process.env) => {
  const result = envSchema.safeParse(resolveSecretEnv(sourceEnv));
  if (!result.success) {
    process.stderr.write(`Invalid environment variables: ${JSON.stringify(result.error.format(), null, 2)}\n`);
    process.exit(1);
  }
  return result.data;
};

export const env = parseEnvConfig();
export type Env = z.infer<typeof envSchema>;
