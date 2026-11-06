import { execSync } from 'node:child_process';
import { HardwareItem } from '../types.js';

export function scanHardware(): HardwareItem {
  try {
    const output = execSync(
      'nvidia-smi --query-gpu=name,driver_version,memory.total --format=csv,noheader,nounits',
      { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'], timeout: 2000 }
    ).trim();

    if (output) {
      const parts = output.split(',').map((p) => p.trim());
      const gpuName = parts[0] || 'NVIDIA GPU';
      const driverVersion = parts[1] || 'Unknown';
      const vramMb = parts[2] ? `${(parseInt(parts[2], 10) / 1024).toFixed(1)} GB VRAM` : 'Unknown VRAM';

      // Check CUDA env or driver
      const cudaEnv = process.env.CUDA_PATH;
      let cudaVersion = cudaEnv ? cudaEnv.split('\\').pop() : undefined;

      return {
        gpuName,
        driverVersion,
        cudaVersion,
        totalVram: vramMb,
        available: true,
      };
    }
  } catch {
    // No NVIDIA GPU or nvidia-smi not in path
  }

  return {
    available: false,
  };
}
