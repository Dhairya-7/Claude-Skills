#!/usr/bin/env node
/**
 * Diff Viewer — Dev Copilot
 * 
 * Generates side-by-side diff views of changes.
 * 
 * Usage:
 *   node diff-viewer.js backup <project-path> <file-path> <workspace-path>
 *   node diff-viewer.js report <workspace-path>
 */

const fs = require('fs');
const path = require('path');

function backupFile(projectPath, filePath, workspacePath) {
  const rollbackDir = path.join(workspacePath, 'implementation', 'rollback');
  fs.mkdirSync(rollbackDir, { recursive: true });
  
  const fullPath = path.join(projectPath, filePath);
  if (fs.existsSync(fullPath)) {
    const backupPath = path.join(rollbackDir, filePath);
    fs.mkdirSync(path.dirname(backupPath), { recursive: true });
    fs.copyFileSync(fullPath, backupPath);
    console.log(`✓ Backed up: ${filePath}`);
  }
}

function generateReport(workspacePath) {
  console.log('📊 Diff report would be generated here');
  console.log(`   Output: ${path.join(workspacePath, 'implementation', 'diffs', 'diff-report.html')}`);
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'backup') {
  backupFile(args[0], args[1], args[2]);
} else if (cmd === 'report') {
  generateReport(args[0]);
}
