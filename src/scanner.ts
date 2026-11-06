import { FullScanResult } from './types.js';
import { scanHardware } from './scanners/hardware.js';
import { scanRuntimes } from './scanners/runtimes.js';
import { scanAssistants } from './scanners/ides.js';
import { scanSkills } from './scanners/skills.js';
import { scanModels } from './scanners/models.js';
import { scanEnvKeys } from './scanners/env.js';
import { formatBytes } from './utils/format.js';

export async function runFullScan(): Promise<FullScanResult> {
  const startTime = Date.now();

  const [hardware, runtimes, assistants, skills, modelCaches, envKeys] = await Promise.all([
    Promise.resolve(scanHardware()),
    scanRuntimes(),
    Promise.resolve(scanAssistants()),
    Promise.resolve(scanSkills()),
    Promise.resolve(scanModels()),
    Promise.resolve(scanEnvKeys()),
  ]);

  const totalModelBytes = modelCaches.reduce((acc, curr) => acc + curr.sizeBytes, 0);
  const scanDurationMs = Date.now() - startTime;

  return {
    hardware,
    runtimes,
    assistants,
    skills,
    modelCaches,
    envKeys,
    totalModelBytes,
    totalModelFormatted: formatBytes(totalModelBytes),
    scanDurationMs,
  };
}
