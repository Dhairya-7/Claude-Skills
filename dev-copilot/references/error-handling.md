# Error Handling & Resilience Protocol

Never lose work. Always communicate failures clearly and offer fallbacks.

## Failure Scenarios

### JIRA Fetch Fails
- **Fallback**: Ask user to paste ticket description manually
- **Recovery**: Parse manual paste as if it came from JIRA

### Project Framework Not Detected
- **Fallback**: Ask user to confirm framework
- **Recovery**: Save detected framework to workspace for future sessions

### Agent Produces Invalid Code
- **Fallback**: Re-attempt with error feedback to agent
- **Recovery**: Flag to user, offer rollback option

### Checkpoint Write Fails
- **Fallback**: Dump state to stdout
- **Recovery**: User can copy-paste state to file

### Linter Not Available
- **Fallback**: Apply basic formatting based on codebase analysis
- **Recovery**: Continue without lint checks

## Core Principle
Save work aggressively. If something might fail, save first.
