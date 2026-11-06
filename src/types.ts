export interface RuntimeItem {
  id: string;
  name: string;
  category: 'LLM Server' | 'Desktop App' | 'Inference Engine' | 'Generative Studio';
  path: string;
  status: 'running' | 'installed' | 'not_found';
  port?: number;
  version?: string;
  details?: string;
}

export interface AssistantItem {
  id: string;
  name: string;
  type: 'IDE' | 'CLI Agent' | 'VS Code Extension' | 'MCP Server';
  path: string;
  version?: string;
  details?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  framework: string;
  path: string;
  description?: string;
  isBuiltin?: boolean;
}

export interface ModelCacheItem {
  id: string;
  name: string;
  path: string;
  sizeBytes: number;
  formattedSize: string;
  modelCount: number;
  models?: string[];
}

export interface HardwareItem {
  gpuName?: string;
  driverVersion?: string;
  cudaVersion?: string;
  totalVram?: string;
  available: boolean;
}

export interface EnvKeyItem {
  key: string;
  isSet: boolean;
  preview?: string;
}

export interface FullScanResult {
  runtimes: RuntimeItem[];
  assistants: AssistantItem[];
  skills: SkillItem[];
  modelCaches: ModelCacheItem[];
  hardware: HardwareItem;
  envKeys: EnvKeyItem[];
  totalModelBytes: number;
  totalModelFormatted: string;
  scanDurationMs: number;
}
