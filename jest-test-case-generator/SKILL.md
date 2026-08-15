---
name: jest-test-generator
description: >
  Generate comprehensive Jest test cases for JavaScript source files in a Node.js environment.
  Use this skill whenever the user asks to write tests, create test cases, generate unit tests,
  add test coverage, write Jest tests, or mentions ".test.js" for any JavaScript file.
  Also trigger when the user uploads a .js file and asks for "tests", "test cases", "coverage",
  "Jest", or "spec". This skill requires the source file to be uploaded — if the user hasn't
  provided one, ask for it before proceeding. Covers controller files, service files, utility
  modules, middleware, route handlers, models, and any general Node.js JavaScript module.
  Do NOT use for TypeScript files, React/Angular frontend components, or non-JavaScript languages.
---

# Jest Test Generator

Generate production-grade Jest test cases for JavaScript (Node.js) source files. The goal is to
produce a single `<filename>.test.js` file that achieves ≥90% line and branch coverage, catches
regressions in both internal logic and real external dependencies, and contains zero filler.

---

## Pre-flight: Source File Required

Before writing a single line of test code, confirm the user has uploaded a `.js` source file.

- Check `/mnt/user-data/uploads/` for the file.
- If no `.js` file is present and none was provided inline, **stop and ask the user to upload it**.
- Do NOT proceed on assumptions or placeholder code.

---

## Step 1 — Analyze the Source File

Read the uploaded source file completely. Build a mental map of:

1. **Exports**: every function, class, or object the module exports.
2. **Internal helpers**: private functions that are called by exports (they need indirect coverage).
3. **Dependencies**: every `require(...)` / `import` at the top of the file.
   - Classify each dependency using the rules in the **Dependency Handling** section below.
4. **Branches**: every `if / else`, `switch / case`, ternary, `try / catch`, `||`, `&&`, `??`,
   early returns, guard clauses, and default parameter paths.
5. **Async patterns**: callbacks, Promises, `async/await` — note which functions are async.
6. **Error paths**: thrown errors, rejected promises, error-first callbacks.

Read `references/dependency-rules.md` now — it contains the authoritative table for how to
handle every category of dependency.

---

## Step 2 — Plan Test Cases (Before Writing Code)

For every exported function (and significant internal path), list:

| Function | Scenario | Branch / Line targeted | Expected outcome |
|----------|----------|------------------------|------------------|
| `createUser` | valid payload | happy path | returns user object |
| `createUser` | missing email | else branch L:34 | throws ValidationError |
| ... | ... | ... | ... |

Rules for the plan:

- **Every branch gets at least one dedicated test.** `if/else` → two tests minimum.
  `switch` → one test per `case` + `default`.
- **No duplicate scenarios.** If two tests would exercise the exact same code path with
  trivially different data, keep only one.
- **Error paths are first-class.** Every `catch`, every thrown error, every rejected promise
  needs a test — not as an afterthought appended at the bottom but interleaved logically with
  the happy path tests of the same function.
- **Edge cases matter.** Empty arrays, `null`, `undefined`, boundary values, empty strings.

---

## Step 3 — Write the Test File

Output a single file named `<source-filename>.test.js` (e.g., `userService.test.js`).

### File Structure

```
// Imports — real dependencies first, then the module under test
// Setup — beforeAll / afterAll / beforeEach / afterEach
// describe('<ModuleName>', () => {
//   describe('<functionName>', () => {
//     test('should <expected behavior> when <condition>', () => { ... });
//   });
// });
```

### Coding Standards for the Test File

Follow every rule below — they are non-negotiable quality gates.

1. **No lint-disable comments.** The file must not contain `// eslint-disable`, `/* eslint-disable */`,
   or any variant. Write code that passes linting naturally.

2. **No Sonar suppression.** No `// NOSONAR`, `// sonar-ignore`, or `@SuppressWarnings`.

3. **No cspell comments.** No `// cspell:ignore`, `// cspell:disable`, or `/* cspell:words ... */`.
   If a variable name looks unusual, that is fine — but never suppress the spell checker.

4. **No duplicate tests.** Every `test(...)` block must target a unique code path or distinct
   behavioral scenario. Two tests that differ only in a trivially different input value but
   exercise the same branch are duplicates — remove one.

5. **Descriptive test names.** Pattern: `should <expected outcome> when <condition>`.
   Bad: `test('test1', ...)`. Good: `test('should return 404 when user is not found', ...)`.

6. **One logical assertion per test.** A test may contain multiple `expect()` calls only when
   they assert different properties of the **same** outcome (e.g., status code + response body).
   Never test two unrelated behaviors in one block.

7. **No magic values without explanation.** If a test uses a specific number or string that
   isn't self-evident, assign it to a clearly named `const`.

8. **Arrange → Act → Assert.** Every test body follows this order. Separate the three sections
   with a blank line for readability.

9. **Async tests must use `async/await`.** No mixing callbacks and promises. Always `await` the
   call and assert on the resolved/rejected value.

10. **Clean up after yourself.** If a test creates state (DB records, temp files, etc.), tear it
    down in `afterEach` or `afterAll`.

---

## Step 4 — Dependency Handling

This is the core philosophy: **do NOT mock external packages or imported functions** unless they
fall into an explicitly allowed mock category. The purpose is to catch breakages in real
dependencies early.

Read `references/dependency-rules.md` for the full dependency classification table. Here is the
summary:

### NEVER mock (use the real thing)

- **Utility libraries**: lodash, moment, dayjs, uuid, validator, joi, yup, zod, etc.
- **Your own internal modules**: other service files, helpers, utils from the same codebase.
- **Data transformation libraries**: csv-parse, xml2js, json5, etc.
- **Encryption / hashing**: bcrypt, crypto-js, jsonwebtoken (for sign/verify in tests).

The test should call these for real. If a dependency update introduces a breaking change, the
test should fail — that is the entire point.

### Allowed to mock (controlled side-effects)

- **Node.js built-in I/O modules**: `fs`, `path`, `child_process`, `http`, `https`, `net`.
  Use `jest.mock('fs')` or `jest.spyOn`.
- **Loggers**: winston, pino, bunyan, console — mock to keep test output clean.
- **Email / SMS senders**: nodemailer, twilio, sns — mock to avoid real sends.
- **External HTTP calls**: axios, node-fetch, got — mock with `jest.mock()` to avoid network.
- **Environment / config**: `process.env` values — set them in `beforeEach`, restore in `afterEach`.

### Special: MongoDB

Use `mongodb-memory-server` for any MongoDB / Mongoose operations.

```javascript
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});
```

This gives each test run a real, isolated MongoDB instance — no mocking, no shared state.

---

## Step 5 — Coverage Self-Check

Before delivering the file, mentally walk through every line and branch of the source:

- For each `if`: is there a test for the truthy case AND the falsy case?
- For each `switch`: is there a test for every `case` and for `default`?
- For each `try/catch`: is there a test that forces the `catch`?
- For each early `return`: is there a test that triggers it?
- For each `||` / `&&` / `??`: are both short-circuit and full-evaluation paths covered?
- For any unreachable code: note it in a comment at the bottom of the test file.

Target: ≥90% line coverage AND ≥90% branch coverage. Push for higher wherever practical
without introducing duplicate or meaningless tests.

---

## Step 6 — Deliver

1. Save the test file as `/mnt/user-data/outputs/<source-filename>.test.js`.
2. Present the file to the user.
3. Give a short summary:
   - Number of `describe` blocks and `test` blocks.
   - Which dependency handling strategy was used (real vs mocked) and why.
   - Any branches that could not be covered and the reason.

Do NOT add lengthy explanations of every test — the user can read the file.

---

## Common Pitfalls to Avoid

- **Over-mocking**: mocking `lodash.get` or `moment().format()` defeats the purpose.
  Let them run for real.
- **Snapshot tests as a crutch**: do not use `toMatchSnapshot()` unless the user specifically
  asks for it. Prefer explicit assertions.
- **Testing implementation details**: don't assert that an internal helper was called N times
  unless the behavior specification demands it. Test outputs, not internals.
- **Copy-paste tests**: if you catch yourself duplicating a test block and changing one value,
  stop. Either the second test covers a genuinely different branch (keep it) or it doesn't
  (delete it).
- **Ignoring async error paths**: `async` functions can reject — always test the rejection
  path, not just the happy path.