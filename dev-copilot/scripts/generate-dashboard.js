#!/usr/bin/env node
/**
 * Dashboard Generator — Dev Copilot
 * 
 * Generates the interactive dashboard HTML from session state.
 * 
 * Usage:
 *   node generate-dashboard.js <workspace-path>
 */

const fs = require('fs');
const path = require('path');

function generateDashboard(workspacePath) {
  const sessionFile = path.join(workspacePath, 'session.json');
  const templateFile = path.resolve(__dirname, '../assets/dashboard-template.html');
  
  if (!fs.existsSync(sessionFile)) {
    console.error('No session.json found');
    return;
  }
  
  const session = JSON.parse(fs.readFileSync(sessionFile, 'utf-8'));
  let template = fs.readFileSync(templateFile, 'utf-8');
  
  // Replace placeholders
  template = template.replace('{{TICKET_ID}}', session.ticket_id || 'MANUAL');
  template = template.replace('{{TICKET_SUMMARY}}', session.ticket_summary || 'Task');
  template = template.replace('{{SESSION_JSON}}', JSON.stringify(session));
  template = template.replace('{{CONTEXT_PERCENT}}', '25');
  
  const outputPath = path.join(workspacePath, 'dashboard.html');
  fs.writeFileSync(outputPath, template);
  
  console.log(`✓ Dashboard generated: ${outputPath}`);
}

const workspacePath = process.argv[2];
if (!workspacePath) {
  console.error('Usage: generate-dashboard.js <workspace-path>');
  process.exit(1);
}

generateDashboard(workspacePath);
