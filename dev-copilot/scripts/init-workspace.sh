#!/bin/bash
# Initialize Dev Copilot Workspace
# Usage: ./init-workspace.sh <ticket-id> [summary]

TICKET_ID=${1:-MANUAL}
SUMMARY=${2:-Development Task}
WORKSPACE="$HOME/Desktop/Claude/${TICKET_ID}"

# Create directory structure
mkdir -p "$WORKSPACE"/{analysis,architecture,ui-designs,implementation/{diffs,docs,rollback},logs,checkpoints}

# Create session.json
cat > "$WORKSPACE/session.json" << EOL
{
  "ticket_id": "$TICKET_ID",
  "ticket_summary": "$SUMMARY",
  "created_at": "$(date -Iseconds)",
  "current_phase": "analysis",
  "phases_completed": [],
  "token_usage": {
    "phase_analysis": 0,
    "phase_architecture": 0,
    "phase_ui_design": 0,
    "phase_implementation": 0,
    "total": 0
  },
  "token_estimates": {
    "phase_analysis": 6000,
    "phase_architecture": 8000,
    "phase_ui_design": 18000,
    "phase_implementation": 20000,
    "total": 52000
  },
  "decisions": {},
  "checkpoints": []
}
EOL

echo "✓ Workspace initialized: $WORKSPACE"
