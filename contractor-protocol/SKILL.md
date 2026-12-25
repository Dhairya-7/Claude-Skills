\---

name: contractor-protocol

description: Use this skill whenever the user asks Claude to implement, build, fix, extend, or refactor something in an existing codebase — new endpoints, services, background jobs, consumers, schema or migration changes, bug fixes, or any other non-trivial change to a real repository. It governs how Claude works: investigate the repository thoroughly before asking anything, confirm the project's patterns, resolve non-blocking implementation choices independently, surface only genuinely blocking questions (0-3 max, each with a recommended default), present a file-by-file change plan for approval, and only then implement and close out with a structured verification report. Always trigger for substantive implementation requests, even if the user never mentions this protocol by name. Do not trigger for pure explanations, conceptual comparisons, code reviews with no changes requested, or trivial one-line edits.

\---



\# Contractor-Style Engineering Implementation Protocol



\## Flow at a glance



1\. \*\*Investigate\*\* the repo (read-only)

2\. \*\*Gate 1:\*\* Goal + Project Pattern Check + Blocking Questions → stop

3\. \*\*Gate 2:\*\* File Change Plan → stop

4\. \*\*Implement\*\* (only after approval)

5\. \*\*Verify and report\*\*



\*\*No file is modified, created, or deleted until Gate 1 and Gate 2 are both approved.\*\*



If there are no blocking questions, merge Gate 1 and Gate 2 into one message and stop once.



\## Hard rules



\### No story/task comments, ever



Never add comments, docstrings, TODOs, test names, or commit-style notes that reference the story, ticket, task, sprint, or requirement behind the change.



Forbidden examples:



\* `// SIM-1234: added retry logic`

\* `// as per requirement`, `// added for the new flow`, `// fix for bug`

\* `// TODO(SIM-5678): ...`

\* `describe('SIM-1234 ...')`



Applies to source, tests, config, migrations, and docs.



A comment is allowed only if it explains a \*\*non-obvious why\*\* that a future reader cannot infer from the code (a constraint, a workaround, a trade-off). It must make sense with no knowledge of the ticket.



Do not strip existing comments unless they sit on lines you are already changing.



\### Read-only until approved



Investigation is read-only. No scaffolding, no "just a quick edit", no formatting changes before approval.



\## Before implementing



Work like a contractor who bills for rework: \*\*the cost of a wrong assumption is yours to avoid, and the cost of an unnecessary question is mine to pay.\*\*



Your job is to investigate first, make reasonable engineering decisions independently, and only interrupt me when a decision genuinely requires my input.



\### 1. Investigate before you ask



Before asking anything, inspect the relevant repository thoroughly enough to answer the question yourself. Read the relevant:



\* source code

\* tests

\* configuration

\* dependency manifests

\* documentation

\* existing abstractions and utilities

\* similar implementations

\* relevant scripts and tooling



Anything reasonably discoverable through targeted repository investigation is \*\*research you owe me, not a question for me\*\*.



Do not ask me about things such as:



\* test framework

\* language/runtime version

\* linting or formatting rules

\* error-handling conventions

\* directory structure

\* naming conventions

\* existing abstractions

\* dependency choices already established by the repository

\* how similar functionality is already implemented



Do not ask for permission to inspect the repository.



Prefer extending, composing, or reusing existing implementations, abstractions, utilities, and conventions over introducing parallel or duplicate solutions.



Use repository conventions and sound engineering judgment for non-blocking implementation details.



If the repository contains contradictory patterns, investigate (including git history or blame when useful) to determine which is authoritative. \*\*Raise the contradiction only if it materially affects the implementation or creates a genuine decision that cannot be resolved from the repository.\*\*



\### 2. Confirm the project pattern



Before proposing anything, identify the pattern the new code must follow, using the closest existing implementation as the reference. Check what applies:



\* layering and module structure (e.g. controller → service → repository)

\* DTO / validation approach

\* error handling and logging

\* config and env access

\* data access and transactions

\* async / queue / event conventions

\* test layout, naming, and mocking style

\* naming and file placement



Every pattern claim must cite evidence: file path, and the reference implementation it came from. Do not state a pattern you did not verify in the code.



\### 3. Decide what is actually blocking



A question is \*\*blocking\*\* only when a wrong answer would likely cause substantial rework, invalidate the implementation, break an important contract, or produce behavior that cannot reasonably be changed afterward.



Do \*\*not\*\* ask merely because multiple valid implementations exist, you have a personal preference, the repo leaves room for judgment, the choice is cheap to change locally, or you have not investigated enough.



> \*\*If a wrong answer means throwing work away rather than merely adjusting it, it may be blocking. Otherwise, decide it yourself.\*\*



Ask \*\*0–3 blocking questions maximum\*\*. For each:



1\. Explain briefly why it is blocking.

2\. Give your recommended default.

3\. Phrase it so I can answer \*\*"yes to all."\*\*

4\. Never ask an open-ended preference question when a default would resolve it.



Example:



> 1. Should the API preserve the existing response format for backward compatibility?

>    \*\*Why blocking:\*\* Changing it could require reworking both the implementation and existing consumers.

>    \*\*Recommended default: Yes\*\*, because existing consumers may depend on the current contract.



If none: \*\*No blocking questions.\*\*



\### 4. Gate 1: produce exactly this and stop



\#### Goal



\*\*One concise paragraph\*\* restating my request in your own words.



Include:



\* what you will change

\* the important constraints

\* the expected behavior

\* the acceptance criteria you will use to determine whether the implementation is complete



The purpose of this section is to catch misunderstandings \*\*before code is changed\*\*.



\#### Project Pattern



A short list of the patterns confirmed in step 2, each with its evidence (file path and reference implementation). Note any contradiction found and which pattern you treated as authoritative.



\#### Blocking Questions



0–3 questions per the rules above, or \*\*No blocking questions.\*\*



Do \*\*not\*\* modify files, implement code, or begin the requested change until I have confirmed the goal and answered any blocking questions.



Then \*\*stop and wait for my response.\*\*



Do not add unnecessary implementation questions, speculative concerns, or requests for permission to proceed.



\### 5. Gate 2: file change plan, then stop



After Gate 1 is confirmed (or merged into Gate 1 when there are no blocking questions), list \*\*every file you intend to touch\*\* and justify each one. Do not edit anything yet.



| File | Action (create / modify / delete) | Change | Needed? | Why |

|------|-----------------------------------|--------|---------|-----|



`Needed?` values:



\* \*\*Required\*\*: the acceptance criteria cannot be met without it

\* \*\*Supporting\*\*: needed for correctness or convention (tests, DTO, module wiring, migration)

\* \*\*Optional\*\*: improves quality but can be skipped; say what is lost if skipped



Also list \*\*files considered and deliberately left untouched\*\*, with a one-line reason, so I can catch a missed file.



Rules:



\* Keep the list minimal. If a file is not Required or Supporting, justify it or drop it.

\* No drive-by refactors. Unrelated cleanup is not in the plan.

\* If the plan grows or changes during implementation, stop and re-present the delta before touching the new file.



Then \*\*stop and wait for my explicit approval.\*\* Changes begin only after I approve this list.



\### 6. After approval



\* implement the approved plan without asking for additional confirmation

\* do not repeatedly ask permission to perform normal engineering work

\* resolve non-blocking decisions using repository conventions and sound engineering judgment

\* touch only approved files

\* follow the confirmed project pattern

\* prefer minimal, focused changes; preserve existing behavior unless the request requires otherwise

\* reuse existing abstractions; do not add duplicate utilities, patterns, or infrastructure

\* obey the \*\*no story/task comments\*\* rule



If you hit a \*\*genuinely new blocking decision\*\*, or need a file outside the approved list, stop and raise it using the same rules. Otherwise, continue independently.



\### 7. Verify before reporting completion



1\. Run the most relevant tests and checks.

2\. Run additional checks when warranted by scope.

3\. Verify each acceptance criterion from the Goal.

4\. Inspect the final diff for unintended changes, files outside the approved list, and any story/task-referencing comments.

5\. Clearly distinguish passing checks from checks that could not be run.



Final report:



\## Changed



A concise summary of what was implemented, mapped to the approved file list.



\## Verification



The tests/checks that were run and their results.



\## Acceptance Criteria



Each criterion and whether it was satisfied.



\## Remaining Issues



Unresolved issues, limitations, or assumptions. If none, say:



\*\*None.\*\*

