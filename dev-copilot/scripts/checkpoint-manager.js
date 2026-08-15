#!/usr/bin/env node
/**
 * Checkpoint Manager — Dev Copilot
 * 
 * Saves and restores session state to enable continuation across conversations.
 * 
 * Usage:
 *   node checkpoint-manager.js save <workspace-path> <reason>
 *   node checkpoint-manager.js restore <workspace-path>
 */

const fs = require('fs');
const path = require('path');

function saveCheckpoint(workspacePath, reason = 'manual') {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const checkpointId = `chk-${timestamp}`;
  
  // Read session.json
  const sessionFile = path.join(workspacePath, 'session.json');
  if (!fs.existsSync(sessionFile)) {
    console.error('No session.json found');
    return;
  }
  
  const session = JSON.parse(fs.readFileSync(sessionFile, 'utf-8'));
  
  // Create checkpoint structure
  const checkpoint = {
    checkpoint_id: checkpointId,
    created_at: new Date().toISOString(),
    reason: reason,
    session_state: {
      ticket_id: session.ticket_id,
      ticket_summary: session.ticket_summary,
      current_phase: session.current_phase,
      phases_completed: session.phases_completed
    },
    token_usage: session.token_usage,
    token_estimates: session.token_estimates,
    decisions: session.decisions
  };
  
  // Write checkpoint
  const checkpointPath = path.join(workspacePath, 'checkpoints', `${checkpointId}.json`);
  fs.writeFileSync(checkpointPath, JSON.stringify(checkpoint, null, 2));
  
  console.log(`✓ Checkpoint saved: ${checkpointPath}`);
}

function restoreCheckpoint(workspacePath) {
  const checkpointsDir = path.join(workspacePath, 'checkpoints');
  const files = fs.readdirSync(checkpointsDir).filter(f => f.endsWith('.json'));
  
  if (files.length === 0) {
    console.error('No checkpoints found');
    return null;
  }
  
  // Get latest checkpoint
  const latest = files.sort().pop();
  const checkpointPath = path.join(checkpointsDir, latest);
  const checkpoint = JSON.parse(fs.readFileSync(checkpointPath, 'utf-8'));
  
  console.log(`✓ Restored checkpoint: ${latest}`);
  console.log(`  Phase: ${checkpoint.session_state.current_phase}`);
  console.log(`  Token usage: ${checkpoint.token_usage.total}`);
  
  return checkpoint;
}

// CLI
const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'save') {
  saveCheckpoint(args[0], args[1]);
} else if (cmd === 'restore') {
  restoreCheckpoint(args[0]);
} else {
  console.log('Usage: checkpoint-manager.js [save|restore] <workspace-path> [reason]');
}
