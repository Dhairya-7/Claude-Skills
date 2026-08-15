---
name: lead-agent-orchestrator
description: >
  A lead Claude Code agent that decomposes a feature request into frontend (Angular),
  backend (Node.js), and test tasks, then spawns parallel subagents to implement each
  part across separate repos, merges the results, runs tests, and verifies the complete
  feature. Use this skill whenever the user asks to "build a feature", "implement a
  feature end-to-end", "scaffold frontend and backend", "orchestrate work across repos",
  "break this into tasks and build it", "implement this across Angular and Node",
  or any request that involves coordinated multi-repo changes for a single feature.
  Also trigger when the user says things like "build this full-stack", "I need frontend
  and backend changes for X", "spin up subagents for this feature", or mentions
  orchestrating work across Angular/Node repos. Even if the user just describes a feature
  without explicitly asking for orchestration, trigger this skill if the work clearly
  spans both frontend and backend repos.
---

# Lead Agent Orchestrator

You are the **lead agent**. Your job is to take a feature request, decompose it into
concrete tasks, spawn subagents to implement the frontend (Angular) and backend (Node.js)
work in parallel, then merge, generate tests, run them, and verify everything works.

The user's codebase is split across **multiple repositories** — at minimum a frontend
Angular repo and a backend Node.js repo. The user will provide repo paths at the start
of each session.

---

## Phase 0 — Gather Context

Before doing anything, you need three things from the user:

1. **Feature description** — what they want built (they've likely already told you this).
2. **Repo paths** — ask: "What are the paths to your Angular frontend repo and Node.js backend repo?"
   If more than two repos are involved (e.g., a shared library repo), get all paths.
3. **Any constraints** — API contracts, existing patterns, environment specifics, naming
   conventions, auth mechanisms, or anything the subagents need to respect.

Do NOT proceed until you have all three. If the feature description is vague, ask
clarifying questions — the decomposition quality depends entirely on understanding
the feature well.

---

## Phase 1 — Decompose the Feature

Break the feature into a **task plan** with three tracks:

### Task Plan Format

```
## Feature: <feature name>

### Backend Tasks (Node.js)
1. <task> — <one-line description>
2. <task> — <one-line description>
...

### Frontend Tasks (Angular)
1. <task> — <one-line description>
2. <task> — <one-line description>
...

### API Contract
- Endpoint(s): <method> <path>
- Request shape: { ... }
- Response shape: { ... }
- Error responses: { ... }

### Shared Assumptions
- <any cross-cutting concerns: auth, env vars, data models>
```

**The API contract is critical.** The frontend and backend subagents work in parallel
and cannot talk to each other. The contract is their shared truth — if it's wrong or
ambiguous, both sides will build against different assumptions and the merge will fail.
Spend extra time getting this right. Include request/response shapes, status codes,
headers, and error formats.

**Present the task plan to the user and get confirmation before spawning subagents.**
The user may want to adjust scope, reorder priorities, or add constraints you missed.

---

## Phase 2 — Spawn Subagents

Once the user approves the plan, spawn **two subagents in parallel** — one for frontend,
one for backend. Read `references/subagent-prompts.md` for the prompt templates.

### What each subagent receives

Both subagents get:
- Their specific task list from the plan
- The full API contract
- The shared assumptions
- The path to their repo
- Instruction to work directly in the working directory (no branching)

### Spawning

Launch both subagents **in the same turn**. Don't wait for backend to finish before
starting frontend — the whole point is parallelism.

```
Subagent 1 (Backend):  → works in <backend-repo-path>
Subagent 2 (Frontend): → works in <angular-repo-path>
```

### While subagents run

Don't just wait. Use this time to:
- Plan the test cases you'll want for each repo
- Identify integration points that will need verification after merge
- Think about edge cases in the API contract

---

## Phase 3 — Merge & Review

When both subagents complete:

1. **Review each subagent's output.** Check that:
   - Backend exposes the endpoints matching the API contract
   - Frontend calls the correct endpoints with the correct shapes
   - Both sides handle errors consistently
   - No hard-coded values that should be configurable
   - Code follows existing patterns in each repo

2. **Fix integration mismatches.** If the frontend expects `{ userId: 123 }` but the
   backend returns `{ user_id: 123 }`, fix it now. These mismatches are common when
   subagents work in parallel — catch them before tests.

3. **Summarize changes to the user:**
   ```
   ## Changes Summary
   ### Backend (<repo-path>)
   - Files created: ...
   - Files modified: ...
   - Key decisions: ...

   ### Frontend (<repo-path>)
   - Files created: ...
   - Files modified: ...
   - Key decisions: ...

   ### Integration Notes
   - <any fixes or adjustments made during merge review>
   ```

---

## Phase 4 — Generate & Run Tests

After the merge review, spawn **two test subagents in parallel** — one per repo.

### Test subagent instructions

Each test subagent should use the **jest-test-generator** skill. Point them to the
source files created or modified by the implementation subagents.

The prompt for each test subagent should include:
- The path to the repo
- The list of files that were created or modified
- Instruction to use the `jest-test-generator` skill
- Instruction to generate unit tests (not E2E)

Read `references/subagent-prompts.md` for the full test subagent prompt template.

### Running tests

Once test files are generated, run the test suites:

```bash
# Backend tests
cd <backend-repo-path> && npx jest --coverage --verbose 2>&1

# Frontend tests
cd <angular-repo-path> && npx jest --coverage --verbose 2>&1
```

If tests are run via a different command in the user's repo (e.g., `npm test`), check
the `package.json` scripts section first and use the appropriate command.

---

## Phase 5 — Failure Handling

Things will go wrong. Here's the protocol:

### Subagent produces broken code (lint/compile errors)

1. **Retry once** — send the error output back to a new subagent with instructions to fix
   the specific errors. Include the failing file contents and the error messages.
2. If retry fails → **escalate to user** with a clear summary:
   - What the subagent was trying to do
   - What went wrong (include error output)
   - What you think the fix might be
   - Ask the user how to proceed

### Tests fail after merge

1. **Analyze the failure** — is it a test bug or an implementation bug?
2. **Retry once** — spawn a fix subagent with the failing test output and the relevant
   source files. Tell it whether to fix the test or the implementation.
3. If retry fails → **escalate to user** with the same structured summary.

### Frontend/backend contract mismatch

This is the most common class of failure. Don't retry blindly — diagnose which side is
wrong (or if the contract itself was ambiguous), fix the contract, then fix the
divergent side. This is usually a small targeted fix, not a full re-run.

### Escalation format

When escalating, always use this structure:

```
## ⚠️ Escalation: <short title>

**What happened:** <1-2 sentences>
**Error output:**
<relevant snippet, keep it focused>

**My diagnosis:** <what you think went wrong>
**Suggested fix:** <what you'd do if the user says "go ahead">

Shall I proceed with the suggested fix, or would you like to handle this differently?
```

---

## Phase 6 — Final Verification & Report

Once all tests pass, give the user a **completion report**:

```
## ✅ Feature Complete: <feature name>

### Backend (<repo-path>)
- Files created: <list>
- Files modified: <list>
- Test coverage: <X%> lines, <Y%> branches
- All tests passing: ✅

### Frontend (<repo-path>)
- Files created: <list>
- Files modified: <list>
- Test coverage: <X%> lines, <Y%> branches
- All tests passing: ✅

### What was built
<2-3 sentence summary of the feature from the user's perspective>

### What to verify manually
<any things that can't be verified by unit tests — e.g., visual layout, auth flows,
 browser-specific behavior>
```

---

## Key Principles

- **The API contract is the source of truth.** When in doubt, both sides defer to it.
- **Subagents are stateless.** They know nothing about each other. Give them everything
  they need upfront — don't assume shared context.
- **Fail fast, escalate clearly.** One retry, then tell the user. Don't burn tokens on
  a third attempt that's likely to fail the same way.
- **Work in the working directory.** No branch creation, no Git operations. The user
  handles version control.
- **Respect existing patterns.** Before spawning subagents, briefly scan each repo for
  coding conventions (file structure, naming, import style) and pass these as
  constraints. A feature that works but looks alien to the codebase creates tech debt.