# Backend test database safety

The default test command must not use a development or Neon database. SQLite ledger integration tests use the temporary files created by `tests/ledger-prototype/isolatedDatabases.js`.

`tests/integration/transferDatabase.test.js` and `tests/integration/contributionDatabase.test.js` write and delete PostgreSQL records. They are skipped unless `TASK5_TEST_DATABASE_URL` points to a locally hosted PostgreSQL database whose name starts with `loveall_task5_test`. When accepted, each test sets the runtime Prisma `DATABASE_URL` to that explicit test target before loading the app. The guard does not print the URL and rejects remote hosts, including Neon.
`tests/integration/transferDatabase.test.js` writes and deletes PostgreSQL records. It is skipped unless `TASK5_TEST_DATABASE_URL` points to a locally hosted PostgreSQL database whose name starts with `loveall_task5_test`. When accepted, the test sets the runtime Prisma `DATABASE_URL` to that explicit test target before loading the app. The guard does not print the URL and rejects remote hosts, including Neon.

Before running that suite, create and independently confirm a disposable local database, then set the environment variable only for that test process. For example, in PowerShell:

```powershell
$env:TASK5_TEST_DATABASE_URL = '<local PostgreSQL URL for loveall_task5_test>'
npm test -- --runTestsByPath tests/integration/transferDatabase.test.js tests/integration/contributionDatabase.test.js
npm test -- --runTestsByPath tests/integration/transferDatabase.test.js
Remove-Item Env:TASK5_TEST_DATABASE_URL
```

Do not substitute the application's normal `DATABASE_URL`. No database is created, migrated, reset, or seeded by this guard.
