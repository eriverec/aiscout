import { Command } from 'commander';
import * as p from '@clack/prompts';
import pc from 'picocolors';
import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { runFullScan } from './scanner.js';
import { renderBanner } from './ui/banner.js';
import { renderScanReport } from './ui/render.js';

const program = new Command();

program
  .name('aiscout')
  .description('Ultra-fast modern CLI to discover AI runtimes, models, skills, and caches on Windows.')
  .version('1.0.1');

program
  .option('-j, --json', 'Output results in JSON format')
  .option('-o, --open', 'Interactively select a path to open in Windows Explorer')
  .option('-s, --save <filepath>', 'Save scan report to JSON file')
  .action(async (options) => {
    // 1. JSON only mode
    if (options.json) {
      const result = await runFullScan();
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    // 2. Astro CLI visual mode
    renderBanner();

    const s = p.spinner();
    s.start(pc.cyan('Scouting Windows system for AI engines, models, skills & caches...'));

    const result = await runFullScan();
    s.stop(pc.green(`Scan complete in ${result.scanDurationMs}ms`));

    // Render report
    renderScanReport(result);

    // Save report if requested
    if (options.save) {
      const savePath = path.resolve(options.save);
      fs.writeFileSync(savePath, JSON.stringify(result, null, 2), 'utf-8');
      p.log.success(pc.green(`Report saved to ${savePath}`));
    }

    // Interactive Open in Explorer mode
    if (options.open || (!process.env.CI && process.stdout.isTTY && !options.json)) {
      const allPaths: { label: string; value: string }[] = [];

      for (const rt of result.runtimes) {
        allPaths.push({ label: `[Runtime] ${rt.name}: ${rt.path}`, value: rt.path });
      }
      for (const mc of result.modelCaches) {
        allPaths.push({ label: `[Models] ${mc.name} (${mc.formattedSize}): ${mc.path}`, value: mc.path });
      }
      for (const sk of result.skills) {
        allPaths.push({ label: `[Skill] ${sk.name}: ${sk.path}`, value: sk.path });
      }
      for (const as of result.assistants) {
        allPaths.push({ label: `[Assistant] ${as.name}: ${as.path}`, value: as.path });
      }

      const action = await p.select({
        message: 'What would you like to do next?',
        options: [
          { label: '✦ Exit', value: 'exit' },
          { label: '📂 Open an AI folder in Windows Explorer', value: 'open' },
          { label: '💾 Export report to aiscout-report.json', value: 'export' },
        ],
      });

      if (p.isCancel(action) || action === 'exit') {
        return;
      }

      if (action === 'export') {
        const exportPath = path.resolve(process.cwd(), 'aiscout-report.json');
        fs.writeFileSync(exportPath, JSON.stringify(result, null, 2), 'utf-8');
        p.outro(pc.green(`✔ Exported successfully to: ${exportPath}`));
        return;
      }

      if (action === 'open') {
        if (allPaths.length === 0) {
          p.log.warn('No locations available to open.');
          return;
        }

        const chosenPath = await p.select({
          message: 'Select a location to reveal in Windows Explorer:',
          options: allPaths.slice(0, 25),
        });

        if (!p.isCancel(chosenPath) && typeof chosenPath === 'string') {
          // If file, open directory
          let targetDir = chosenPath;
          try {
            if (fs.existsSync(chosenPath) && fs.statSync(chosenPath).isFile()) {
              targetDir = path.dirname(chosenPath);
            }
          } catch {
            // ignore
          }
          exec(`explorer "${targetDir}"`);
          p.outro(pc.green(`✔ Opened in Windows Explorer: ${targetDir}`));
          return;
        }
      }
    }
  });

// Specific command: models
program
  .command('models')
  .description('Inspect all AI models stored on disk and disk space consumption')
  .action(async () => {
    renderBanner();
    const result = await runFullScan();
    console.log();
    console.log(pc.bold(pc.magenta('◇  AI Model Storage Breakdown:')));
    console.log(pc.dim(`Total space consumed: `) + pc.bold(pc.green(result.totalModelFormatted)));
    console.log();
    for (const mc of result.modelCaches) {
      console.log(`  ${pc.cyan('●')} ${pc.bold(mc.name)}: ${pc.yellow(mc.formattedSize)}`);
      console.log(`    ${pc.dim('Path:')} ${mc.path}`);
      if (mc.models && mc.models.length > 0) {
        console.log(`    ${pc.dim('Models:')} ${mc.models.join(', ')}`);
      }
      console.log();
    }
  });

// Specific command: skills
program
  .command('skills')
  .description('List all discovered agent skills and prompt instructions')
  .action(async () => {
    renderBanner();
    const result = await runFullScan();
    console.log();
    console.log(pc.bold(pc.magenta(`◇  Discovered Skills & Rules (${result.skills.length}):`)));
    console.log();
    for (const sk of result.skills) {
      console.log(`  ${pc.yellow('●')} ${pc.bold(sk.name)} ${pc.dim(`[${sk.framework}]`)}`);
      console.log(`    ${pc.dim('Path:')} ${sk.path}`);
      if (sk.description) console.log(`    ${pc.dim('Info:')} ${sk.description}`);
      console.log();
    }
  });

program.parse(process.argv);
