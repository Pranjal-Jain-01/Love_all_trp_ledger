const { resolveTask5DisposableDatabaseUrl } = require("../helpers/task5DisposableDatabase");

describe("Task 5 destructive integration database guard", () => {
  test("accepts only an explicitly named loopback PostgreSQL test database", () => {
    const target = "postgresql://demo:synthetic@127.0.0.1:5432/loveall_task5_test_local";
    expect(resolveTask5DisposableDatabaseUrl({ TASK5_TEST_DATABASE_URL: target })).toBe(target);
  });

  test.each([
    undefined,
    "",
    "postgresql://user:pass@localhost:5432/development",
    "postgresql://user:pass@db.example.test:5432/loveall_task5_test_local",
    "postgresql://user:pass@example.neon.tech:5432/loveall_task5_test_local",
    "sqlite://localhost/loveall_task5_test_local",
    "not a database url",
  ])("rejects unsafe or missing target %s", (target) => {
    expect(resolveTask5DisposableDatabaseUrl({ TASK5_TEST_DATABASE_URL: target })).toBeNull();
  });
});
