# Dev Copilot — AI-Powered SDLC Agent for Claude Code

An intelligent developer copilot that transforms JIRA tickets into fully implemented, tested,
and documented code through a structured, phase-gated workflow with token budget management
and multi-agent parallel implementation.

## Quick Start

### 1. Install

**Option A — From .skill file:**
```bash
# Claude Code will auto-detect and install
cp dev-copilot.skill ~/.claude/skills/
```

**Option B — From zip:**
```bash
unzip dev-copilot.zip -d ~/.claude/skills/
```

**Option C — Manual:**
```bash
# Copy the entire dev-copilot/ folder into your skills directory
cp -r dev-copilot/ ~/.claude/skills/dev-copilot/
```

### 2. Connect JIRA (Optional)

If you want automatic ticket pulling, make sure your Atlassian MCP is connected in Claude Code.
The skill also works with manually pasted ticket descriptions — JIRA is not required.

### 3. Use It

Open Claude Code in your project directory and say any of these:

```
"Work on PROJ-1234"
"Implement this ticket: [paste description]"
"Help me build [feature description]"
"Pick up where we left off"
```

The skill triggers automatically and guides you through the pipeline.

## How It Works

### Phase Pipeline

```
Phase 1: ANALYZE     →  Phase 2: ARCHITECT    →  Phase 3: UI DESIGN   →  Phase 4: IMPLEMENT
├─ Parse ticket         ├─ System design          ├─ 2-3 mockup variants  ├─ Multi-agent coding
├─ Impact analysis      ├─ Interactive diagram    ├─ Match project style   ├─ Parallel execution
├─ Task breakdown       ├─ API/DB/component plan  ├─ User selects one      ├─ Auto-lint & format
└─ Clarifying Q's       └─ Dependency graph       └─ Component specs       ├─ Diff view
                                                                           └─ Auto-documentation
```

Each phase requires your explicit approval before proceeding. You can also:
- **Skip phases** — "Skip UI design" (for backend-only work)
- **Jump to any phase** — "Jump to implementation" (if you already have a design)
- **Resume from checkpoint** — "Resume from ~/Desktop/Claude/PROJ-1234/"

### What Gets Created

All files are stored in `~/Desktop/Claude/{ticket-id}/`:

```
~/Desktop/Claude/PROJ-1234-add-payment-gateway/
├── session.json                    # Session state, token tracking, decisions
├── dashboard.html                  # Interactive dashboard (open in browser)
├── analysis/
│   └── analysis-report.md          # Impact analysis, tasks, questions
├── architecture/
│   ├── architecture.md             # Detailed text architecture
│   ├── architecture.html           # Interactive visual diagram
│   └── implementation-plan.md      # Task breakdown & dependency graph
├── ui-designs/
│   ├── variant-1-*.html            # Design option 1
│   ├── variant-2-*.html            # Design option 2
│   ├── selected-design.html        # Chosen design
│   └── component-specs.md          # Component specifications
├── implementation/
│   ├── {agent-id}/                 # Each agent's output
│   ├── diffs/                      # Diff views for all changed files
│   ├── docs/                       # Auto-generated documentation
│   ├── rollback/                   # Backup of original files
│   └── pr-description.md           # Ready-to-use PR description
├── checkpoints/                    # Auto-saved session states
└── logs/                           # Agent execution logs, token breakdown
```

### Token Budget System

Before any work starts, you get a cost estimate:

```
Token Budget Estimate (Complexity: MEDIUM)
┌──────────────────┬───────────────┐
│ Phase            │ Est. Tokens   │
├──────────────────┼───────────────┤
│ Analysis         │     ~6,000    │
│ Architecture     │     ~8,000    │
│ UI Design (×3)   │    ~18,000    │
│ Implementation   │    ~20,000    │
│ Total            │    ~54,500    │
└──────────────────┴───────────────┘
```

You can toggle phases on/off to stay within budget. The dashboard tracks spending in real time.

### Context Window Protection

The skill monitors context window usage and automatically saves checkpoints:
- **At 85%** — Auto-checkpoint with full state
- **At 90%** — Emergency save, provides resume instructions
- **After each phase** — Routine checkpoint

To resume: just point Claude Code at the workspace folder.

### Session History

All sessions are tracked in `~/Desktop/Claude/.session-history.json`. You can:
- "Show me my recent dev-copilot sessions"
- "Resume the payment gateway ticket"
- "How many tokens have I used this week?"

## Commands Reference

| Command | What it does |
|---------|----------------|
| `Work on PROJ-1234` | Start new session from JIRA ticket |
| `Implement: [description]` | Start from manual description |
| `Resume from ~/Desktop/Claude/...` | Continue previous session |
| `Jump to phase 3` | Skip ahead to a specific phase |
| `Skip this phase` | Skip current phase |
| `Save checkpoint` | Manual checkpoint save |
| `Show token budget` | Display current spending |
| `Roll back backend-agent` | Undo a specific agent's changes |
| `Show diff for auth.service.ts` | View changes to a file |
| `Show session history` | List all past sessions |

## Requirements

- **Claude Code** — CLI tool from Anthropic
- **Node.js 18+** — For utility scripts
- **Atlassian MCP** — Optional, for JIRA integration

## Troubleshooting

**Skill doesn't trigger:**
Make sure the folder is in your Claude Code skills directory and the `SKILL.md` file is at the root.

**JIRA fetch fails:**
The skill will fall back to asking you to paste the ticket details manually. Check your Atlassian
MCP connection in Claude Code settings.

**Dashboard doesn't update:**
Refresh the browser tab. The dashboard reads from `session.json` on load — it's a static HTML file,
not a live server.

**Context runs out mid-work:**
Check the `checkpoints/` folder for the latest checkpoint summary. Start a new Claude Code session
and say "Resume from [workspace path]".
