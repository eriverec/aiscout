import fs from 'node:fs';
import path from 'node:path';
import { ModelCacheItem } from '../types.js';
import { USER_PROFILE, LOCAL_APP_DATA, exists, safeReadDir, getFolderSize } from '../utils/paths.js';
import { formatBytes } from '../utils/format.js';

export function scanModels(): ModelCacheItem[] {
  const caches: ModelCacheItem[] = [];

  // 1. Ollama Models
  {
    const ollamaModelsDir = path.join(USER_PROFILE, '.ollama', 'models');
    if (exists(ollamaModelsDir)) {
      const { sizeBytes } = getFolderSize(ollamaModelsDir);
      const manifestDir = path.join(ollamaModelsDir, 'manifests');
      const modelsList: string[] = [];

      // Extract model names from manifests if available
      function findManifests(dir: string, depth = 0) {
        if (depth > 3 || !exists(dir)) return;
        try {
          const entries = fs.readdirSync(dir, { withFileTypes: true });
          for (const ent of entries) {
            const full = path.join(dir, ent.name);
            if (ent.isDirectory()) {
              findManifests(full, depth + 1);
            } else if (ent.isFile()) {
              // Manifest file name is often tag, parent folder is model name
              const parent = path.basename(dir);
              modelsList.push(`${parent}:${ent.name}`);
            }
          }
        } catch {
          // ignore
        }
      }

      findManifests(manifestDir);

      caches.push({
        id: 'ollama-models',
        name: 'Ollama Models',
        path: ollamaModelsDir,
        sizeBytes,
        formattedSize: formatBytes(sizeBytes),
        modelCount: modelsList.length,
        models: modelsList.slice(0, 10),
      });
    }
  }

  // 2. LM Studio Models Cache
  {
    const lmPaths = [
      path.join(USER_PROFILE, '.cache', 'lm-studio', 'models'),
      path.join(USER_PROFILE, '.lmstudio', 'models'),
    ];

    for (const lmDir of lmPaths) {
      if (exists(lmDir)) {
        const { sizeBytes } = getFolderSize(lmDir);
        const authors = safeReadDir(lmDir);
        const modelsList: string[] = [];

        for (const author of authors) {
          const authorDir = path.join(lmDir, author);
          if (fs.existsSync(authorDir) && fs.statSync(authorDir).isDirectory()) {
            const sub = safeReadDir(authorDir);
            for (const s of sub) {
              modelsList.push(`${author}/${s}`);
            }
          }
        }

        caches.push({
          id: 'lm-studio-models',
          name: 'LM Studio Models',
          path: lmDir,
          sizeBytes,
          formattedSize: formatBytes(sizeBytes),
          modelCount: modelsList.length,
          models: modelsList.slice(0, 10),
        });
        break;
      }
    }
  }

  // 3. Hugging Face Hub Cache
  {
    const hfDir = path.join(USER_PROFILE, '.cache', 'huggingface', 'hub');
    if (exists(hfDir)) {
      const { sizeBytes } = getFolderSize(hfDir);
      const entries = safeReadDir(hfDir);
      const modelNames = entries
        .filter((e) => e.startsWith('models--'))
        .map((e) => e.replace('models--', '').replace(/--/g, '/'));

      caches.push({
        id: 'hf-cache',
        name: 'Hugging Face Hub Cache',
        path: hfDir,
        sizeBytes,
        formattedSize: formatBytes(sizeBytes),
        modelCount: modelNames.length,
        models: modelNames.slice(0, 10),
      });
    }
  }

  // 4. Jan.ai Models
  {
    const janDir = path.join(USER_PROFILE, 'jan', 'models');
    if (exists(janDir)) {
      const { sizeBytes } = getFolderSize(janDir);
      const entries = safeReadDir(janDir);
      caches.push({
        id: 'jan-models',
        name: 'Jan.ai Models',
        path: janDir,
        sizeBytes,
        formattedSize: formatBytes(sizeBytes),
        modelCount: entries.length,
        models: entries.slice(0, 5),
      });
    }
  }

  // 5. GPT4All Models
  {
    const gpt4AllDir = path.join(LOCAL_APP_DATA, 'nomic.ai', 'GPT4All');
    if (exists(gpt4AllDir)) {
      const { sizeBytes } = getFolderSize(gpt4AllDir);
      const files = safeReadDir(gpt4AllDir).filter((f) => f.endsWith('.bin') || f.endsWith('.gguf'));
      if (files.length > 0 || sizeBytes > 1024 * 1024) {
        caches.push({
          id: 'gpt4all-models',
          name: 'GPT4All Models',
          path: gpt4AllDir,
          sizeBytes,
          formattedSize: formatBytes(sizeBytes),
          modelCount: files.length,
          models: files.slice(0, 5),
        });
      }
    }
  }

  return caches;
}
