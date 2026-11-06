# ▲ aiscout

> **The ultra-fast AI Ecosystem Scout for Windows.**  
> Built with modern Astro CLI aesthetics, `@clack/prompts`, and blazing-fast scanning.

[![npm version](https://img.shields.io/badge/version-1.0.1-magenta.svg)](#)
[![license](https://img.shields.io/badge/license-MIT-cyan.svg)](#)
[![platform](https://img.shields.io/badge/platform-Windows%20%7C%20Cross--Platform-brightgreen.svg)](#)

---

## ⚡ Quick Start

You can run it directly without installing via `npx` (just like `npx create-astro` or `npx vercel`):

```bash
npx aiscout
```

Or install globally:

```bash
npm install -g aiscout
```

Then run anywhere from PowerShell or Command Prompt:

```bash
aiscout
```

---

## 🎯 ¿Qué detecta en tu sistema?

| Categoría | Elementos detectados | Información extraída |
| :--- | :--- | :--- |
| **🚀 Local LLM Runtimes** | Ollama, LM Studio, Jan.ai, GPT4All, KoboldCPP, llama.cpp, ComfyUI, Oobabooga | Ruta ejecutable, estado activo/apagado, puerto local (11434, 1234, etc.) |
| **💻 AI IDEs & Asistentes** | Cursor, Windsurf, Claude Code CLI, Zed | Rutas binarias, directorios de configuración |
| **🧩 Extensiones VS Code** | GitHub Copilot, Continue.dev, Cline, Roo Code, Claude Dev, Context7 MCP, etc. | Directorio de instalación en `%USERPROFILE%\.vscode\extensions` |
| **🧠 Agent Skills & Reglas** | Antigravity / Gemini CLI (`builtin` y `custom`), Continue Prompts, Claude Commands | Rutas completas, nombres de skills, descripción extraída de `SKILL.md` |
| **📦 Modelos & Caché** | Ollama Models, Hugging Face Hub, LM Studio cache, Jan models, GPT4All | Modelos descargados y cálculo exacto de GB ocupados en disco |
| **⚡ Aceleración Hardware** | GPUs NVIDIA, Drivers, CUDA, VRAM total | Detección automática mediante `nvidia-smi` |
| **🔑 Variables de Entorno** | `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `OLLAMA_HOST`, etc. | Detecta presencia sin exponer tus claves privadas |

---

## 💻 Comandos y Opciones

### Escaneo General Interactivo (Estilo Astro CLI)
```bash
aiscout
```
Muestra un reporte estructurado con formato visual y te permite:
- Abrir cualquier carpeta detectada en el Explorador de Windows con un solo clic.
- Exportar los resultados a `aiscout-report.json`.

### Ver sólo Modelos y Espacio en Disco
```bash
aiscout models
```
Muestra cuánto espacio ocupan tus modelos de Ollama, LM Studio y Hugging Face.

### Ver sólo Skills e Instrucciones de Agentes
```bash
aiscout skills
```
Lista todas las skills instaladas y sus descripciones completas.

### Salida JSON (Para scripts y automatización)
```bash
aiscout --json
```

### Guardar reporte directamente a archivo
```bash
aiscout --save reporte.json
```

---

## 🤖 Uso como AI Agent Skill (Claude Code, Cursor, Codex, Agensi)

`aiscout` incluye un paquete oficial de **Agent Skill** listo para ser utilizado por agentes autónomos de codificación (Claude Code, Cursor, Antigravity, OpenHands, Agensi.io).

El skill le enseña al agente a:
- Descubrir automáticamente el hardware del usuario (VRAM, GPUs NVIDIA) antes de sugerir modelos locales.
- Detectar si Ollama o LM Studio están corriendo y sus puertos activos (`11434`, `1234`).
- Diagnosticar problemas de espacio en disco causados por cachés de Hugging Face o modelos GGUF.

La definición completa del skill se encuentra en [`skills/aiscout/SKILL.md`](skills/aiscout/SKILL.md).

Para generar el archivo zip listo para publicar o compartir en marketplaces:
```bash
npm run pack:skill
```
Esto genera `aiscout-skill.zip` en la raíz del proyecto.

---

## 🛠️ Desarrollo Local

```bash
# Instalar dependencias
npm install

# Compilar proyecto
npm run build

# Enlazar localmente para probar como comando global
npm link
```
