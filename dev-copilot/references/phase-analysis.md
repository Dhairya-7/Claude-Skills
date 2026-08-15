# Phase 1: Analysis — Ticket Parsing & Impact Assessment

This phase breaks down the JIRA ticket into actionable tasks and identifies all impacted areas.

## Objectives
1. Parse ticket summary, description, acceptance criteria, and linked issues
2. Identify impacted subsystems (frontend, backend, database, infrastructure)
3. List all tasks and subtasks in plain language
4. Flag blocking questions that need clarification
5. Create a token budget estimate for Phase 2-4

## Output: analysis-report.md

```markdown
# Analysis Report — PROJ-1234: Add Payment Method to Onboarding

## Summary
[One-line ticket description]

## Acceptance Criteria
- Criterion 1
- Criterion 2
...

## Impacted Areas
- **Frontend**: Onboarding flow, payment form component
- **Backend**: PaymentMethod controller, PaymentService
- **Database**: New PaymentMethod table, migration
- **Infrastructure**: None

## Task Breakdown
### Task 1: Database
- Create PaymentMethod table with schema
- Add foreign key to users
- Write migration with rollback

### Task 2: API
- Create POST /payments/methods endpoint
- Add validation and error handling

### Task 3: Frontend
- Build PaymentForm component
- Integrate into onboarding flow

## Questions for Product
- [Blocking question 1?]
- [Blocking question 2?]

## Complexity Assessment
- **Scope**: Medium
- **Risk**: Low
- **Dependencies**: None
```

## Guidelines
- Use clear, plain language
- Number all tasks sequentially
- Flag anything blocking or risky
- Estimate complexity (Small/Medium/Large)
