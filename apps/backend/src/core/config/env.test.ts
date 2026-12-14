import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { parseEnvConfig, resolveSecretEnv } from "./env";

describe("Environment and Docker Secrets Resolution", () => {
  const tempFiles: string[] = [];

  afterEach(() => {
    for (const file of tempFiles.splice(0)) {
      if (fs.existsSync(file)) {
        fs.unlinkSync(file);
      }
    }
  });

  it("loads JWT_SECRET and DB_PASSWORD from *_FILE paths when direct env vars are unset", () => {
    const tmpDir = os.tmpdir();
    const jwtFile = path.join(tmpDir, `axon-jwt-${Date.now()}.txt`);
    const dbFile = path.join(tmpDir, `axon-db-${Date.now()}.txt`);
    fs.writeFileSync(jwtFile, "super_secret_jwt_from_docker_secrets_2026\n", "utf8");
    fs.writeFileSync(dbFile, "db_secret_pass_123\n", "utf8");
    tempFiles.push(jwtFile, dbFile);

    const parsed = parseEnvConfig({
      NODE_ENV: "test",
      JWT_SECRET_FILE: jwtFile,
      DB_PASSWORD_FILE: dbFile,
    });

    expect(parsed.JWT_SECRET).toBe("super_secret_jwt_from_docker_secrets_2026");
    expect(parsed.DB_PASSWORD).toBe("db_secret_pass_123");
  });

  it("prefers explicit environment variables over *_FILE when both are provided", () => {
    const tmpDir = os.tmpdir();
    const jwtFile = path.join(tmpDir, `axon-jwt-override-${Date.now()}.txt`);
    fs.writeFileSync(jwtFile, "file_secret_value_should_not_override", "utf8");
    tempFiles.push(jwtFile);

    const resolved = resolveSecretEnv({
      JWT_SECRET: "direct_env_secret_value_123456",
      JWT_SECRET_FILE: jwtFile,
    });

    expect(resolved.JWT_SECRET).toBe("direct_env_secret_value_123456");
  });

  it("parses optional OIDC issuer, audience, and jwks uri", () => {
    const parsed = parseEnvConfig({
      NODE_ENV: "test",
      OIDC_ISSUER: "https://keycloak.local/realms/axon",
      OIDC_AUDIENCE: "axon-backend",
      OIDC_JWKS_URI: "https://keycloak.local/realms/axon/protocol/openid-connect/certs",
    });

    expect(parsed.OIDC_ISSUER).toBe("https://keycloak.local/realms/axon");
    expect(parsed.OIDC_AUDIENCE).toBe("axon-backend");
    expect(parsed.OIDC_JWKS_URI).toBe("https://keycloak.local/realms/axon/protocol/openid-connect/certs");
  });

  it("treats empty string OIDC URLs as undefined", () => {
    const parsed = parseEnvConfig({
      NODE_ENV: "test",
      OIDC_ISSUER: "",
      OIDC_PUBLIC_ISSUER: "",
      OIDC_JWKS_URI: "",
    });

    expect(parsed.OIDC_ISSUER).toBeUndefined();
    expect(parsed.OIDC_PUBLIC_ISSUER).toBeUndefined();
    expect(parsed.OIDC_JWKS_URI).toBeUndefined();
  });
});
