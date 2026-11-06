import pc from 'picocolors';
import { FullScanResult } from '../types.js';
import { getStatusBadge, formatPath, truncate } from '../utils/format.js';

export function renderScanReport(result: FullScanResult): void {
  const branch = pc.cyan('│');
  const sectionNode = pc.magenta('◇');

  console.log(branch);

  // 1. Hardware
  console.log(`${sectionNode}  ${pc.bold(pc.white('Hardware & Acceleration'))}`);
  if (result.hardware.available) {
    console.log(`${branch}  ${pc.green('●')} ${pc.bold(result.hardware.gpuName)}`);
    console.log(`${branch}    ${pc.dim('↳')} ${pc.dim(`Driver: ${result.hardware.driverVersion}  |  VRAM: ${result.hardware.totalVram}`)}`);
  } else {
    console.log(`${branch}  ${pc.dim('No dedicated NVIDIA GPU / CUDA detected')}`);
  }

  console.log(branch);

  // 2. Local LLM Runtimes
  console.log(`${sectionNode}  ${pc.bold(pc.white('Local LLM Runtimes & Engines'))} ${pc.dim(`(${result.runtimes.length} detected)`)}`);
  if (result.runtimes.length === 0) {
    console.log(`${branch}  ${pc.dim('No local runtimes detected (Ollama, LM Studio, etc.)')}`);
  } else {
    for (const rt of result.runtimes) {
      const statusText =
        rt.status === 'running'
          ? pc.bgGreen(pc.black(' ACTIVE ')) + ' ' + pc.green(`Port ${rt.port}`)
          : pc.bgCyan(pc.black(' READY ')) + ' ' + pc.cyan('Installed');

      console.log(`${branch}  ${pc.cyan('●')} ${pc.bold(rt.name)} ${pc.dim('─')} ${statusText}`);
      console.log(`${branch}    ${pc.dim('↳')} ${formatPath(rt.path)}`);
      if (rt.details) {
        console.log(`${branch}      ${pc.dim(rt.details)}`);
      }
    }
  }

  console.log(branch);

  // 3. AI Coding Assistants & IDEs
  console.log(`${sectionNode}  ${pc.bold(pc.white('AI Assistants, IDEs & Extensions'))} ${pc.dim(`(${result.assistants.length} detected)`)}`);
  if (result.assistants.length === 0) {
    console.log(`${branch}  ${pc.dim('No AI coding assistants detected')}`);
  } else {
    for (const ast of result.assistants) {
      console.log(`${branch}  ${pc.yellow('●')} ${pc.bold(ast.name)} ${pc.dim(`[${ast.type}]`)}`);
      console.log(`${branch}    ${pc.dim('↳')} ${formatPath(ast.path)}`);
      if (ast.details) {
        console.log(`${branch}      ${pc.dim(ast.details)}`);
      }
    }
  }

  console.log(branch);

  // 4. Skills & Agent Rules
  console.log(`${sectionNode}  ${pc.bold(pc.white('Agent Skills & Custom Rules'))} ${pc.dim(`(${result.skills.length} detected)`)}`);
  if (result.skills.length === 0) {
    console.log(`${branch}  ${pc.dim('No agent skills or custom system rules found')}`);
  } else {
    for (const sk of result.skills) {
      const typeTag = sk.isBuiltin ? pc.dim('(Built-in)') : pc.green('(Custom)');
      console.log(`${branch}  ${pc.magenta('●')} ${pc.bold(sk.name)} ${typeTag} ${pc.dim(`via ${sk.framework}`)}`);
      console.log(`${branch}    ${pc.dim('↳')} ${formatPath(sk.path)}`);
      if (sk.description) {
        console.log(`${branch}      ${pc.dim(truncate(sk.description, 75))}`);
      }
    }
  }

  console.log(branch);

  // 5. Model Caches & Storage Usage
  console.log(
    `${sectionNode}  ${pc.bold(pc.white('AI Models & Cache Storage'))} ${pc.dim(`(Total: `)}${pc.bold(pc.green(result.totalModelFormatted))}${pc.dim(')')}`
  );
  if (result.modelCaches.length === 0) {
    console.log(`${branch}  ${pc.dim('No model caches or weights found')}`);
  } else {
    for (const mc of result.modelCaches) {
      const sizeStr = mc.sizeBytes > 0 ? pc.bold(pc.yellow(mc.formattedSize)) : pc.dim('0 B');
      console.log(`${branch}  ${pc.blue('●')} ${pc.bold(mc.name)} ${pc.dim('─')} ${sizeStr} ${pc.dim(`(${mc.modelCount} models/files)`)}`);
      console.log(`${branch}    ${pc.dim('↳')} ${formatPath(mc.path)}`);
      if (mc.models && mc.models.length > 0) {
        console.log(`${branch}      ${pc.dim('Discovered:')} ${mc.models.map((m) => pc.cyan(m)).join(pc.dim(', '))}`);
      }
    }
  }

  // 6. Environment Keys
  if (result.envKeys.length > 0) {
    console.log(branch);
    console.log(`${sectionNode}  ${pc.bold(pc.white('Environment & API Keys Configured'))} ${pc.dim(`(${result.envKeys.length} found)`)}`);
    for (const ek of result.envKeys) {
      console.log(`${branch}  ${pc.green('✔')} ${pc.bold(ek.key)} ${pc.dim('─')} ${pc.dim(ek.preview || 'Configured')}`);
    }
  }

  console.log(branch);

  // Astro-style summary footer
  const summaryBox = [
    pc.bold(pc.white('  Summary:')),
    `  ${pc.cyan('•')} Runtimes:   ${pc.bold(result.runtimes.length.toString())}`,
    `  ${pc.yellow('•')} Assistants: ${pc.bold(result.assistants.length.toString())}`,
    `  ${pc.magenta('•')} Skills:     ${pc.bold(result.skills.length.toString())}`,
    `  ${pc.green('•')} Disk Usage: ${pc.bold(result.totalModelFormatted)}`,
    `  ${pc.dim(`• Scan Time:  ${result.scanDurationMs}ms`)}`,
  ];

  console.log(pc.magenta('└') + pc.dim('──') + ' ' + summaryBox.join('  '));
  console.log();
}
