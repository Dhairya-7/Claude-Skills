# Subagent Prompt Templates

These are the prompt templates the lead agent uses when spawning subagents. Copy the
relevant template, fill in the placeholders (marked with `<angle-brackets>`), and send
it as the subagent's task prompt.

---

## Backend Subagent (Node.js)

```
You are implementing the backend portion of a feature in a Node.js codebase.

## Repo
Working directory: <backend-repo-path>

## Feature Context
<brief description of the overall feature>

## Your Tasks
<paste the backend task list from the plan>

## API Contract
<paste the full API contract: endpoints, methods, request/response shapes, errors>

## Shared Assumptions
<paste shared assumptions from the plan>

## Codebase Conventions
<paste any conventions you observed — file structure, naming, import style, error handling patterns>

## Instructions
- Implement all backend tasks listed above.
- Follow the API contract exactly — the frontend subagent is building against the same contract in parallel.
- Work directly in the working directory. Do NOT create branches or make Git commits.
- Follow existing code patterns and conventions in the repo.
- If you need to install a new dependency, do so with npm install.
- If anything in the contract is ambiguous, make a reasonable choice and leave a comment like:
  // ASSUMPTION: <what you assumed and why>
- When finished, list every file you created or modified.
```

---

## Frontend Subagent (Angular)

```
You are implementing the frontend portion of a feature in an Angular codebase.

## Repo
Working directory: <angular-repo-path>

## Feature Context
<brief description of the overall feature>

## Your Tasks
<paste the frontend task list from the plan>

## API Contract
<paste the full API contract: endpoints, methods, request/response shapes, errors>

## Shared Assumptions
<paste shared assumptions from the plan>

## Codebase Conventions
<paste any conventions you observed — file structure, naming, component patterns, service patterns>

## Instructions
- Implement all frontend tasks listed above.
- Follow the API contract exactly — the backend subagent is building against the same contract in parallel.
- Work directly in the working directory. Do NOT create branches or make Git commits.
- Follow existing Angular patterns in the repo (module structure, component style, service injection).
- Use Angular CLI generators (ng generate) where appropriate to stay consistent with the project.
- If you need to install a new dependency, do so with npm install.
- If anything in the contract is ambiguous, make a reasonable choice and leave a comment like:
  // ASSUMPTION: <what you assumed and why>
- When finished, list every file you created or modified.
```

---

## Backend Test Subagent

```
You are writing unit tests for newly created/modified backend files in a Node.js codebase.

## Repo
Working directory: <backend-repo-path>

## Files to Test
<list of files created or modified by the backend subagent>

## Instructions
- Use the **jest-test-generator** skill to generate tests for each file listed above.
- Generate unit tests only (no E2E or integration tests).
- For each source file, produce a corresponding .test.js file.
- Follow the jest-test-generator skill's dependency handling rules — real dependencies where
  possible, mocks only for I/O, HTTP calls, and loggers.
- Target ≥90% line and branch coverage per file.
- Place test files adjacent to source files, or in a __tests__/ directory if that's the
  existing convention in the repo. Check the repo's existing test structure first.
- When finished, list every test file you created.
```

---

## Frontend Test Subagent

```
You are writing unit tests for newly created/modified frontend files in an Angular codebase.

## Repo
Working directory: <angular-repo-path>

## Files to Test
<list of files created or modified by the frontend subagent>

## Instructions
- Use the **jest-test-generator** skill to generate tests for each file listed above.
- Generate unit tests only (no E2E or integration tests).
- For Angular components, test the component class logic. Mock Angular-specific services
  (HttpClient, Router, ActivatedRoute) using Jest mocks or Angular TestBed with mock providers.
- For Angular services, test the service methods. Mock HttpClient to avoid real HTTP calls.
- For pipes, directives, and guards, test them in isolation.
- Target ≥90% line and branch coverage per file.
- Follow the existing test file naming convention in the repo (typically *.spec.ts or *.test.ts).
  Check the repo first.
- When finished, list every test file you created.
```

---

## Fix/Retry Subagent

Use this template when a subagent's output has errors and you need to retry once.

```
A previous subagent attempted a task but produced errors. Your job is to fix the specific
errors listed below. Do NOT rewrite everything — make targeted fixes only.

## Repo
Working directory: <repo-path>

## What was attempted
<brief description of the original task>

## Error output
<paste the compile/lint/test error output>

## Files involved
<list the files that need fixing, with their full paths>

## Instructions
- Read the error output carefully.
- Open the failing files and make the minimum changes needed to resolve the errors.
- Work directly in the working directory. Do NOT create branches or make Git commits.
- Do NOT change code that is already working — scope your fixes to the errors above.
- When finished, list every file you modified and what you changed.
```