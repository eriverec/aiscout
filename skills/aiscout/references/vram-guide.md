# VRAM & Local Model Selection Guide

When using `aiscout` output, use this matrix to match the detected GPU VRAM (`hardware.totalVram`) with optimal model weights and quantization:

| Detected VRAM | Recommended Parameter Size | Typical Quantization | Example Recommended Models |
| :--- | :--- | :--- | :--- |
| **No GPU / CPU only** | 1B – 3B | Q4_K_M | `llama3.2:1b`, `llama3.2:3b`, `qwen2.5-coder:1.5b` |
| **4 GB VRAM** | 3B | Q4_K_M, Q5_K_M | `llama3.2:3b`, `phi-3.5-mini-instruct`, `stable-code:3b` |
| **6 GB VRAM** | 7B – 8B | Q4_0, Q4_K_S, Q4_K_M | `qwen2.5-coder:7b`, `llama3.1:8b-instruct-q4_0`, `deepseek-coder:6.7b` |
| **8 GB VRAM** | 7B – 8B | Q5_K_M, Q8_0, or FP16 | `llama3.1:8b`, `qwen2.5:7b`, `mistral:7b-instruct-v0.3` |
| **12 GB VRAM** | 14B | Q4_K_M, Q5_K_M | `qwen2.5-coder:14b`, `deepseek-coder:14b`, `phi-4:14b` |
| **16 GB VRAM** | 14B – 32B | 14B FP16 or 32B Q4_K_M | `qwen2.5:14b`, `qwen2.5-coder:32b-instruct-q4_K_M`, `command-r:35b` |
| **24 GB VRAM** | 32B – 70B | 32B FP16 or 70B Q4_K_M | `llama3.3:70b-instruct-q4_K_M`, `qwen2.5:72b-instruct-q4_K_M` |

### Key Considerations:
1. **Context Window Memory**: Remember that running at 32k or 128k context windows adds 1–3 GB of VRAM overhead for KV-cache unless flash-attention or 8-bit KV caching is enabled.
2. **Concurrent Runtimes**: Check `runtimes` to see if ComfyUI or SD/Flux is running alongside Ollama; running both simultaneously will split available VRAM.
