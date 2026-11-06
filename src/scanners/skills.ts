import fs from 'node:fs';
import path from 'node:path';
import { SkillItem } from '../types.js';
import { USER_PROFILE, exists, safeReadDir } from '../utils/paths.js';

export function scanSkills(): SkillItem[] {
  const skills: SkillItem[] = [];

  // 1. Antigravity / Gemini CLI Builtin Skills
  const agyBuiltinDir = path.join(USER_PROFILE, '.gemini', 'antigravity-cli', 'builtin', 'skills');
  if (exists(agyBuiltinDir)) {
    const skillFolders = safeReadDir(agyBuiltinDir);
    for (const folder of skillFolders) {
      const fullPath = path.join(agyBuiltinDir, folder);
      const skillMd = path.join(fullPath, 'SKILL.md');
      let desc = 'Built-in Antigravity capability';

      if (exists(skillMd)) {
        try {
          const content = fs.readFileSync(skillMd, 'utf-8');
          // Handle multiline description (e.g. description: >- or description: |)
          const multilineMatch = content.match(/description:\s*[>|]-?\s*\r?\n((?:\s+.*\r?\n?)+)/i);
          if (multilineMatch) {
            desc = multilineMatch[1]
              .split(/\r?\n/)
              .map((l) => l.trim())
              .filter(Boolean)
              .join(' ');
          } else {
            const singleMatch = content.match(/description:\s*(.+)/i);
            if (singleMatch) {
              desc = singleMatch[1].replace(/['"]/g, '').trim();
            }
          }
        } catch {
          // ignore
        }
      }

      skills.push({
        id: `agy-builtin-${folder}`,
        name: folder,
        framework: 'Antigravity / Gemini CLI (Built-in)',
        path: fullPath,
        description: desc,
        isBuiltin: true,
      });
    }
  }

  // 2. Antigravity / Gemini CLI Custom User Skills
  const agyCustomDir = path.join(USER_PROFILE, '.gemini', 'antigravity-cli', 'skills');
  if (exists(agyCustomDir)) {
    const skillFolders = safeReadDir(agyCustomDir);
    for (const folder of skillFolders) {
      const fullPath = path.join(agyCustomDir, folder);
      const skillMd = path.join(fullPath, 'SKILL.md');
      let desc = 'Custom user skill';

      if (exists(skillMd)) {
        try {
          const content = fs.readFileSync(skillMd, 'utf-8');
          const multilineMatch = content.match(/description:\s*[>|]-?\s*\r?\n((?:\s+.*\r?\n?)+)/i);
          if (multilineMatch) {
            desc = multilineMatch[1]
              .split(/\r?\n/)
              .map((l) => l.trim())
              .filter(Boolean)
              .join(' ');
          } else {
            const singleMatch = content.match(/description:\s*(.+)/i);
            if (singleMatch) {
              desc = singleMatch[1].replace(/['"]/g, '').trim();
            }
          }
        } catch {
          // ignore
        }
      }

      skills.push({
        id: `agy-custom-${folder}`,
        name: folder,
        framework: 'Antigravity / Gemini CLI (Custom)',
        path: fullPath,
        description: desc,
        isBuiltin: false,
      });
    }
  }

  // 3. Continue.dev Prompts & System Rules
  const continuePromptsDir = path.join(USER_PROFILE, '.continue', 'prompts');
  if (exists(continuePromptsDir)) {
    const files = safeReadDir(continuePromptsDir);
    for (const file of files) {
      skills.push({
        id: `continue-prompt-${file}`,
        name: file.replace(/\.(prompt|md|txt)$/i, ''),
        framework: 'Continue.dev Prompts',
        path: path.join(continuePromptsDir, file),
        description: 'Custom Continue slash prompt',
        isBuiltin: false,
      });
    }
  }

  // 4. Claude Code Custom Commands & Skills
  const claudeCommandsDir = path.join(USER_PROFILE, '.claude', 'commands');
  if (exists(claudeCommandsDir)) {
    const files = safeReadDir(claudeCommandsDir);
    for (const file of files) {
      skills.push({
        id: `claude-cmd-${file}`,
        name: file,
        framework: 'Claude Code Commands',
        path: path.join(claudeCommandsDir, file),
        description: 'Custom Claude Code CLI command/prompt',
        isBuiltin: false,
      });
    }
  }

  return skills;
}
