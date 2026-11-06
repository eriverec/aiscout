import path from 'node:path';
import { AssistantItem } from '../types.js';
import {
  USER_PROFILE,
  LOCAL_APP_DATA,
  ROAMING_APP_DATA,
  exists,
  findExecutable,
  safeReadDir,
} from '../utils/paths.js';

export function scanAssistants(): AssistantItem[] {
  const assistants: AssistantItem[] = [];

  // 1. Cursor IDE
  {
    const exe = [
      path.join(LOCAL_APP_DATA, 'Programs', 'cursor', 'Cursor.exe'),
      path.join(USER_PROFILE, 'AppData', 'Local', 'Programs', 'cursor', 'Cursor.exe'),
    ].find(exists);
    const configDir = path.join(USER_PROFILE, '.cursor');

    if (exe || exists(configDir)) {
      assistants.push({
        id: 'cursor',
        name: 'Cursor',
        type: 'IDE',
        path: exe || configDir,
        details: 'AI-first code editor fork of VS Code',
      });
    }
  }

  // 2. Windsurf IDE (Codeium)
  {
    const exe = [
      path.join(LOCAL_APP_DATA, 'Programs', 'Windsurf', 'Windsurf.exe'),
      path.join(USER_PROFILE, 'AppData', 'Local', 'Programs', 'Windsurf', 'Windsurf.exe'),
    ].find(exists);
    const configDir = path.join(USER_PROFILE, '.windsurf');

    if (exe || exists(configDir)) {
      assistants.push({
        id: 'windsurf',
        name: 'Windsurf',
        type: 'IDE',
        path: exe || configDir,
        details: 'Agentic IDE powered by Codeium Cascade',
      });
    }
  }

  // 3. Claude Code CLI
  {
    const exe =
      findExecutable('claude') ||
      [
        path.join(USER_PROFILE, '.local', 'bin', 'claude.exe'),
        path.join(ROAMING_APP_DATA, 'npm', 'claude.cmd'),
        path.join(LOCAL_APP_DATA, 'Programs', 'Claude', 'Claude.exe'),
      ].find(exists);
    const claudeConfig = path.join(USER_PROFILE, '.claude.json');

    if (exe || exists(claudeConfig)) {
      assistants.push({
        id: 'claude-code',
        name: 'Claude Code (Anthropic CLI)',
        type: 'CLI Agent',
        path: exe || claudeConfig,
        details: 'Official terminal coding agent by Anthropic',
      });
    }
  }

  // 4. VS Code AI Extensions
  {
    const extensionsDir = path.join(USER_PROFILE, '.vscode', 'extensions');
    if (exists(extensionsDir)) {
      const folders = safeReadDir(extensionsDir);

      const knownAiExtensions: Record<string, { name: string; details: string }> = {
        'github.copilot': { name: 'GitHub Copilot', details: 'AI pair programmer' },
        'github.copilot-chat': { name: 'GitHub Copilot Chat', details: 'Interactive Copilot chat' },
        'continue.continue': { name: 'Continue.dev', details: 'Open-source local & cloud AI copilot' },
        'saoudrizwan.claude-dev': { name: 'Claude Dev', details: 'Autonomous agent extension' },
        'rooveterinaryinc.roo-cline': { name: 'Roo Code', details: 'Autonomous AI coding assistant' },
        'cline.cline': { name: 'Cline', details: 'Autonomous coding agent in VS Code' },
        'codeium.codeium': { name: 'Codeium', details: 'AI code completion and chat' },
        'tabnine.tabnine-vscode': { name: 'Tabnine', details: 'AI code completion' },
        'supermaven.supermaven': { name: 'Supermaven', details: 'Ultra-fast AI copilot' },
        'upstash.context7-mcp': { name: 'Upstash Context7 MCP', details: 'Model Context Protocol connector' },
        'sourcegraph.cody-ai': { name: 'Sourcegraph Cody', details: 'AI codebase comprehension' },
      };

      for (const folder of folders) {
        for (const [prefix, meta] of Object.entries(knownAiExtensions)) {
          if (folder.toLowerCase().startsWith(prefix.toLowerCase())) {
            assistants.push({
              id: `vscode-ext-${prefix}`,
              name: `VS Code: ${meta.name}`,
              type: 'VS Code Extension',
              path: path.join(extensionsDir, folder),
              details: meta.details,
            });
          }
        }
      }
    }
  }

  return assistants;
}
