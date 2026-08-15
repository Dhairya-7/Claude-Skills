# Phase 4: Implementation — Multi-Agent Code Generation

Deploy multiple coding agents to implement the architecture in parallel.

## Agent Types
- **database-agent**: Migrations, schema
- **types-agent**: TypeScript definitions
- **backend-agent**: API routes, services
- **frontend-agent**: React components
- **tests-agent**: Unit and integration tests

## Agent Protocol
Each agent receives:
1. Architecture specification
2. Code style guide from existing project
3. Specific tasks/files to implement
4. Access to existing codebase for reference

Each agent outputs:
1. Implemented code files
2. Test file (if applicable)
3. Summary of what was implemented
4. Any blockers or questions

## Rollback
If an agent's output is bad:
- All changes are backed up
- Can be rolled back with user command
- Original files are preserved in `rollback/` folder
