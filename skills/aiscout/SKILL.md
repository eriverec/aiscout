---
name: aiscout
description: Detect and inspect local AI runtimes (Ollama, LM Studio, ComfyUI), downloaded models, Hugging Face caches, NVIDIA GPU/VRAM specs, and agent skills on Windows. Use when checking available local LLMs, verifying VRAM for model quantization, troubleshooting local API ports, discovering installed agent rules, or diagnosing storage issues from AI model caches.
compatibility: Windows 10/11, Node.js >= 18.0.0
license: MIT
metadata:
  author: eriveraec
  version: 1.0.1
  npm: aiscout
---

# `aiscout` — Windows AI Environment & Local Model Inspector

`aiscout` is an ultra-fast scanner that audits the host machine's local AI ecosystem in under one second. It identifies hardware acceleration, active local inference runtimes, downloaded model files, agent skills, and AI-enabled IDEs.

Use this skill whenever you need ground-truth visibility into the user's local AI setup before giving model recommendations, setting up local LLM endpoints, or troubleshooting inference performance.

---

## Quick Execution

Execute the scanner in non-interactive JSON mode using the terminal:

```bash
npx --yes aiscout --json
```

> **Note:** If `aiscout` is already installed globally, `aiscout --json` produces identical results without downloading through `npx`.

---

## When to Use This Skill

Activate this skill when:
- The user asks what local models or LLM engines are installed on their machine.
- You need to determine whether Ollama, LM Studio, or ComfyUI is active and what port it uses.
- You need to check the user's GPU model, driver version, or available VRAM before recommending a model size or quantization (e.g., 7B vs 14B vs 70B).
- The user is running low on disk space due to local model caches (`.cache/huggingface`, `.ollama/models`, `.lmstudio/models`).
- You need to audit installed agent skills, Continue prompts, or Cursor/Claude Code rules on Windows.

---

## Parsing the Output JSON

The scan returns a structured object:

```typescript
interface AiscoutResult {
  hardware: {
    gpuName: string | null;      // e.g. "NVIDIA GeForce RTX 4050 Laptop GPU"
    driverVersion: string | null;// e.g. "617.42"
    totalVram: string | null;    // e.g. "6.0 GB VRAM"
    available: boolean;          // true if NVIDIA GPU detected
  };
  runtimes: Array<{
    id: string;                  // "ollama" | "lm-studio" | "comfyui" | ...
    name: string;
    category: string;            // "LLM Server" | "Desktop App" | "Generative Studio"
    path: string;
    port: number;                // 11434, 1234, 8188, etc.
    status: string;              // "installed"
    details: string;
  }>;
  assistants: Array<{
    id: string;                  // "cursor" | "windsurf" | "claude-code" | ...
    name: string;
    type: string;                // "IDE" | "CLI Agent" | "VS Code Extension"
    path: string;
    details: string;
  }>;
  skills: Array<{
    id: string;
    name: string;
    framework: string;
    path: string;
    description: string;
    isBuiltin: boolean;
  }>;
  modelCaches: Array<{
    id: string;                  // "ollama-models" | "lm-studio-models" | "hf-cache"
    name: string;
    path: string;
    sizeBytes: number;
    formattedSize: string;       // e.g. "1.0 GB"
    modelCount: number;
    models: string[];            // List of model names/checkpoints
  }>;
  envKeys: string[];             // Names of set keys (e.g. OPENAI_API_KEY) without values
  totalModelBytes: number;
  totalModelFormatted: string;   // e.g. "1.0 GB"
  scanDurationMs: number;
}
```

---

## Agent Decision Workflows

### 1. Local LLM Endpoint Configuration
When configuring an AI assistant, plugin, or script to communicate with local models:
1. Locate the entry in `runtimes` where `id === "ollama"` or `id === "lm-studio"`.
2. For Ollama:
   - Base URL: `http://localhost:11434`
   - OpenAI compatible endpoint: `http://localhost:11434/v1`
3. For LM Studio:
   - Base URL: `http://localhost:1234/v1`
4. Inspect `modelCaches` to verify if any models are already downloaded before instructing the user to trigger a generation.

### 2. Sizing Models According to VRAM
Refer to `hardware.totalVram`:
- **VRAM < 6 GB**: Suggest lightweight models ($\le$ 3B-4B parameters, e.g. `llama3.2:3b`, `phi-3.5-mini`, `qwen2.5-coder:3b`).
- **6 GB - 8 GB VRAM**: Suggest 7B/8B models with 4-bit quantization (e.g. `qwen2.5-coder:7b-instruct-q4_K_M`, `llama3.1:8b-instruct-q4_0`).
- **12 GB - 16 GB VRAM**: Suggest 14B models or 8B models at higher precision (`q8_0` or 16-bit).
- **No GPU (`hardware.available === false`)**: Advise CPU inference with small quantized models (3B-7B Q4) or cloud fallback.

### 3. Disk Space Cleanup & Cache Management
If the user reports high disk usage:
1. Check `totalModelFormatted` and each entry in `modelCaches`.
2. Identify which cache is largest (e.g. Hugging Face Hub `~/.cache/huggingface/hub` or Ollama blobs).
3. Report the exact paths found so the user can safely inspect or prune unused models.

---

## References

For detailed output schema and VRAM compatibility recommendations, inspect:
- [output-schema.json](file:///references/output-schema.json)
- [vram-guide.md](file:///references/vram-guide.md)
