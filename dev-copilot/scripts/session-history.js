#!/usr/bin/env node
/**
 * Session History — Dev Copilot
 * 
 * Tracks all dev-copilot sessions in a central history file.
 * Located at: ~/.session-history.json
 * 
 * Usage:
 *   node session-history.js register <workspace-path>
 *   node session-history.js update <workspace-path> <phase>
 *   node session-history.js list
 *   node session-history.js stats
 *   node session-history.js find <query>
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

const HISTORY_FILE = path.join(os.homedir(), '.session-history.json');

function ensureHistoryFile() {
  if (!fs.existsSync(HISTORY_FILE)) {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify({ sessions: [] }, null, 2));
  }
}

function registerSession(workspacePath) {
  ensureHistoryFile();
  const history = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8'));
  const sessionFile = path.join(workspacePath, 'session.json');
  
  if (fs.existsSync(sessionFile)) {
    const session = JSON.parse(fs.readFileSync(sessionFile, 'utf-8'));
    history.sessions.push({
      ticket_id: session.ticket_id,
      ticket_summary: session.ticket_summary,
      workspace: workspacePath,
      started_at: new Date().toISOString(),
      phases_completed: [],
      tokens_total: 0
    });
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));
  }
}

function listSessions() {
  ensureHistoryFile();
  const history = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8'));
  console.log('Recent Sessions:');
  history.sessions.slice(-10).reverse().forEach((s, i) => {
    console.log(`  ${i + 1}. ${s.ticket_id} — ${s.ticket_summary}`);
    console.log(`     Started: ${new Date(s.started_at).toLocaleDateString()}`);
  });
}

function getStats() {
  ensureHistoryFile();
  const history = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8'));
  const totalSessions = history.sessions.length;
  const totalTokens = history.sessions.reduce((sum, s) => sum + (s.tokens_total || 0), 0);
  
  console.log('Session Statistics:');
  console.log(`  Total Sessions: ${totalSessions}`);
  console.log(`  Total Tokens Used: ${totalTokens}`);
  if (totalSessions > 0) {
    console.log(`  Avg Tokens/Session: ${Math.round(totalTokens / totalSessions)}`);
  }
}

// CLI
const [cmd, ...args] = process.argv.slice(2);
ensureHistoryFile();

switch (cmd) {
  case 'register':
    registerSession(args[0]);
    break;
  case 'list':
    listSessions();
    break;
  case 'stats':
    getStats();
    break;
  default:
    console.log('Usage: session-history.js [register|list|stats|find]');
}
