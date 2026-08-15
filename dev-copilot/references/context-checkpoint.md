# Context Window Management & Checkpointing

This document defines how the skill preserves work state and enables continuation across conversations.
The goal is zero lost work — every decision, every approval, every line of code generated should be
recoverable from a checkpoint.

## When to Checkpoint

### Automatic Checkpoints
Save a checkpoint automatically after:
1. Each phase completion (Phase 1 → checkpoint, Phase 2 → checkpoint, etc.)
2. Each implementation agent batch completion
3. Any user decision or approval
4. Every 15-20 minutes of active work

### Emergency Checkpoint (Context Window Limit)
When the context window reaches approximately 85-90% capacity:
1. IMMEDIATELY stop current work
2. Save everything to disk
3. Notify the user
4. Provide resume instructions

How to estimate context usage: Track the conversation length heuristically. If the conversation
has been going on for many turns with long outputs (code files, analysis documents, architecture
descriptions), assume context is getting full. Err on the side of checkpointing early rather than
losing work.

Signs context is getting full:
- Conversation has exceeded 30+ back-and-forth turns
- Multiple large code files have been generated
- Long documents have been read from the project
- Multiple agent task briefs have been created

## Checkpoint File Structure

### checkpoint-{timestamp}.json
```json
{
  "checkpoint_id": "chk-20250115-103045",
  "created_at": "2025-01-15T10:30:45Z",
  "reason": "phase_complete | emergency_context_limit | user_requested | periodic",
  
  "session_state": {
    "ticket_id": "PROJ-1234",
    "ticket_summary": "Add payment method to onboarding",
    "current_phase": "implementation",
    "phases_completed": ["analysis", "architecture", "ui_design"],
    "current_batch": 2,
    "total_batches": 4
  },
  
  "decisions": {
    "analysis": {
      "approved_at": "2025-01-15T09:15:00Z",
      "blocking_questions_resolved": [
        {"question": "Shared vs per-user?", "answer": "Per-user"}
      ],
      "scope_changes": []
    },
    "architecture": {
      "approved_at": "2025-01-15T09:45:00Z",
      "key_decisions": [
        "Using Stripe SDK v14 directly, no abstraction layer",
        "New PaymentMethod table with foreign key to users"
      ],
      "modified_from_original": false
    },
    "ui_design": {
      "selected_variant": "variant-2-modal",
      "modifications_requested": ["Changed button color to match brand primary"],
      "approved_at": "2025-01-15T10:00:00Z"
    }
  },
  
  "implementation_state": {
    "task_list": [
      {"id": "T1", "status": "complete", "agent": "db-1"},
      {"id": "T2", "status": "complete", "agent": "types-1"},
      {"id": "T3", "status": "in_progress", "agent": "backend-1"},
      {"id": "T4", "status": "pending", "agent": null}
    ],
    "completed_files": [
      "src/migrations/20250115_add_payment_method.ts",
      "src/types/payment.types.ts"
    ],
    "in_progress_files": [
      "src/services/payment.service.ts"
    ],
    "pending_files": [
      "src/controllers/payment.controller.ts",
      "src/components/PaymentForm.tsx"
    ]
  },
  
  "token_usage": {
    "phase_analysis": 5200,
    "phase_architecture": 9800,
    "phase_ui_design": 16400,
    "phase_implementation": 12300,
    "total": 43700
  },
  
  "continuation_estimate": {
    "tokens_to_restore_context": 2000,
    "remaining_work_estimate": 18000,
    "total_continuation_cost": 20000,
    "remaining_phases": ["implementation (batches 3-4)"]
  },
  
  "file_manifest": {
    "workspace": "$HOME/Desktop/Claude/PROJ-1234-payment-onboarding",
    "files": {
      "analysis/analysis-report.md": "complete",
      "architecture/architecture.md": "complete",
      "architecture/architecture.html": "complete",
      "architecture/implementation-plan.md": "complete",
      "ui-designs/variant-1-inline.html": "complete",
      "ui-designs/variant-2-modal.html": "complete",
      "ui-designs/selected-design.html": "complete",
      "ui-designs/component-specs.md": "complete",
      "implementation/db-1/": "complete",
      "implementation/types-1/": "complete",
      "implementation/backend-1/": "in_progress",
      "dashboard.html": "latest version",
      "session.json": "latest version"
    }
  }
}
```

### checkpoint-{timestamp}-summary.md

A human-readable summary that can be pasted into a new conversation to restore context:

```markdown
# Dev Copilot Checkpoint — PROJ-1234: Add Payment Method to Onboarding

## Resume Instructions
To continue this session, provide this file to Claude with the dev-copilot skill:
"Resume the dev-copilot session from checkpoint: $HOME/Desktop/Claude/PROJ-1234-payment-onboarding/checkpoints/chk-20250115-103045"

## Status
- ✅ Phase 1: Analysis — Complete and approved
- ✅ Phase 2: Architecture — Complete and approved  
- ✅ Phase 3: UI Design — Variant 2 (modal) selected and approved
- 🔄 Phase 4: Implementation — Batch 2 of 4 in progress

## Key Decisions
1. Payment methods are per-user (not shared across teams)
2. Using Stripe SDK v14 directly, no abstraction layer
3. New PaymentMethod table with FK to users table
4. UI: Modal-based payment form (variant 2)
5. Button color changed to match brand primary (#1a73e8)

## Completed Work
- Database migration: `20250115_add_payment_method.ts`
- Type definitions: `payment.types.ts`  
- Service layer: In progress (PaymentService ~70% done)

## Remaining Work
- Complete PaymentService
- Implement PaymentController
- Build PaymentForm component
- Integration tests
- E2E tests

## Token Usage
- Spent so far: 43,700
- Estimated remaining: ~18,000
- Context restore cost: ~2,000
```

## Resuming from a Checkpoint

When the user says "resume" or "continue" or provides a checkpoint path:

1. Read `session.json` from the workspace
2. Read the latest checkpoint file
3. Verify all referenced files still exist on disk
4. Inform the user of current status
5. Resume from the next incomplete step
6. Do NOT re-read files that were already processed (use the checkpoint summary instead)

### Resume Prompt Optimization

To minimize token usage when resuming:
- Only read the checkpoint summary, not the full analysis/architecture documents
- Only read files that are needed for the current and next step
- Reference file paths instead of re-loading file contents where possible
- Skip re-presenting completed work unless the user asks to review it

## User-Requested Checkpoints

The user can say "save checkpoint" at any time. When they do:
1. Immediately save the current state
2. Confirm the checkpoint was saved with the file path
3. Continue working

## Checkpoint Cleanup

After successful completion of all phases:
- Keep the final checkpoint and summary
- Keep `session.json` with the complete history
- Optionally compress older checkpoints (but don't delete them)
