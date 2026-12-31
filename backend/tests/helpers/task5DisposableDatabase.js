const TASK5_DATABASE_NAME_PATTERN = /^loveall_task5_test(?:_[a-z0-9_]+)?$/i;

function resolveTask5DisposableDatabaseUrl(env = process.env) {
  const value = env.TASK5_TEST_DATABASE_URL;
  if (typeof value !== "string" || value.length === 0) return null;

  try {
    const parsed = new URL(value);
    if (!new Set(["postgres:", "postgresql:"]).has(parsed.protocol)) return null;
    if (!new Set(["localhost", "127.0.0.1", "::1", "[::1]"]).has(parsed.hostname.toLowerCase())) return null;

    const databaseName = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
    if (!TASK5_DATABASE_NAME_PATTERN.test(databaseName)) return null;
    return value;
  } catch {
    return null;
  }
}

module.exports = { resolveTask5DisposableDatabaseUrl };
