import path from 'node:path';
import { RuntimeItem } from '../types.js';
import {
  USER_PROFILE,
  LOCAL_APP_DATA,
  PROGRAM_FILES,
  exists,
  findExecutable,
  isPortActive,
} from '../utils/paths.js';

export async function scanRuntimes(): Promise<RuntimeItem[]> {
  const results: RuntimeItem[] = [];

  // 1. Ollama
  {
    const port = 11434;
    const isRunning = await isPortActive(port);
    const exe =
      findExecutable('ollama') ||
      [
        path.join(LOCAL_APP_DATA, 'Programs', 'Ollama', 'ollama.exe'),
        path.join(PROGRAM_FILES, 'Ollama', 'ollama.exe'),
        path.join(USER_PROFILE, 'AppData', 'Local', 'Programs', 'Ollama', 'ollama.exe'),
      ].find(exists);

    const dir = path.join(USER_PROFILE, '.ollama');
    const isInstalled = !!exe || exists(dir);

    if (isRunning || isInstalled) {
      results.push({
        id: 'ollama',
        name: 'Ollama',
        category: 'LLM Server',
        path: exe || dir,
        port,
        status: isRunning ? 'running' : 'installed',
        details: isRunning
          ? `Server active on port ${port} (API accessible)`
          : `Binary located at ${exe || dir}`,
      });
    }
  }

  // 2. LM Studio
  {
    const port = 1234;
    const isRunning = await isPortActive(port);
    const exe =
      findExecutable('lms') ||
      [
        path.join(LOCAL_APP_DATA, 'Programs', 'LM Studio', 'LM Studio.exe'),
        path.join(USER_PROFILE, 'AppData', 'Local', 'Programs', 'LM Studio', 'LM Studio.exe'),
        path.join(PROGRAM_FILES, 'LM Studio', 'LM Studio.exe'),
      ].find(exists);

    const dataDir = path.join(USER_PROFILE, '.cache', 'lm-studio');
    const isInstalled = !!exe || exists(dataDir);

    if (isRunning || isInstalled) {
      results.push({
        id: 'lm-studio',
        name: 'LM Studio',
        category: 'Desktop App',
        path: exe || dataDir,
        port,
        status: isRunning ? 'running' : 'installed',
        details: isRunning
          ? `Local inference server running on port ${port}`
          : `Installed in local app directory`,
      });
    }
  }

  // 3. Jan.ai
  {
    const port = 1337;
    const isRunning = await isPortActive(port);
    const exe = [
      path.join(LOCAL_APP_DATA, 'Programs', 'Jan', 'Jan.exe'),
      path.join(USER_PROFILE, 'AppData', 'Local', 'Programs', 'Jan', 'Jan.exe'),
    ].find(exists);
    const dataDir = path.join(USER_PROFILE, 'jan');
    const isInstalled = !!exe || exists(dataDir);

    if (isRunning || isInstalled) {
      results.push({
        id: 'jan',
        name: 'Jan (Jan.ai)',
        category: 'Desktop App',
        path: exe || dataDir,
        port,
        status: isRunning ? 'running' : 'installed',
        details: isRunning ? `Local server responding on port ${port}` : 'Desktop local AI assistant',
      });
    }
  }

  // 4. GPT4All
  {
    const port = 4891;
    const isRunning = await isPortActive(port);
    const exe = [
      path.join(PROGRAM_FILES, 'GPT4All', 'bin', 'chat.exe'),
      path.join(LOCAL_APP_DATA, 'nomic.ai', 'GPT4All'),
    ].find(exists);

    if (isRunning || exe) {
      results.push({
        id: 'gpt4all',
        name: 'GPT4All',
        category: 'Desktop App',
        path: exe || 'Default Nomic AI path',
        port,
        status: isRunning ? 'running' : 'installed',
        details: 'Nomic open-source local LLM client',
      });
    }
  }

  // 5. KoboldCPP
  {
    const port = 5001;
    const isRunning = await isPortActive(port);
    const exe = findExecutable('koboldcpp');

    if (isRunning || exe) {
      results.push({
        id: 'koboldcpp',
        name: 'KoboldCPP',
        category: 'Inference Engine',
        path: exe || `Active on http://localhost:${port}`,
        port,
        status: isRunning ? 'running' : 'installed',
        details: 'GGUF fast C++ inference engine',
      });
    }
  }

  // 6. llama.cpp (llama-server / llama-cli)
  {
    const port = 8080;
    const isRunning = await isPortActive(port);
    const exe = findExecutable('llama-server') || findExecutable('llama-cli');

    if (isRunning || exe) {
      results.push({
        id: 'llamacpp',
        name: 'llama.cpp',
        category: 'Inference Engine',
        path: exe || `Server responding at port ${port}`,
        port,
        status: isRunning ? 'running' : 'installed',
        details: 'Raw C/C++ native LLM inference engine',
      });
    }
  }

  // 7. ComfyUI
  {
    const port = 8188;
    const isRunning = await isPortActive(port);
    const folder = [
      path.join(USER_PROFILE, 'ComfyUI_windows_portable'),
      path.join(USER_PROFILE, 'ComfyUI'),
    ].find(exists);

    if (isRunning || folder) {
      results.push({
        id: 'comfyui',
        name: 'ComfyUI',
        category: 'Generative Studio',
        path: folder || `Running on port ${port}`,
        port,
        status: isRunning ? 'running' : 'installed',
        details: 'Modular node-based Stable Diffusion/Flux GUI',
      });
    }
  }

  // 8. Text Generation WebUI (Oobabooga)
  {
    const folder = [
      path.join(USER_PROFILE, 'text-generation-webui'),
      path.join(USER_PROFILE, 'oobabooga_windows'),
    ].find(exists);

    if (folder) {
      const isRunning = await isPortActive(7860);
      results.push({
        id: 'oobabooga',
        name: 'Text Generation WebUI (Oobabooga)',
        category: 'LLM Server',
        path: folder,
        status: isRunning ? 'running' : 'installed',
        details: 'Gradio LLM web server interface',
      });
    }
  }

  return results;
}
