import { EnvKeyItem } from '../types.js';

export function scanEnvKeys(): EnvKeyItem[] {
  const targetKeys = [
    'OPENAI_API_KEY',
    'ANTHROPIC_API_KEY',
    'GEMINI_API_KEY',
    'GROQ_API_KEY',
    'MISTRAL_API_KEY',
    'COHERE_API_KEY',
    'DEEPSEEK_API_KEY',
    'HUGGING_FACE_HUB_TOKEN',
    'HF_TOKEN',
    'OLLAMA_HOST',
    'LM_STUDIO_API_URL',
  ];

  const results: EnvKeyItem[] = [];

  for (const key of targetKeys) {
    const val = process.env[key];
    if (val && val.trim().length > 0) {
      const trimmed = val.trim();
      let preview = '••••••••';
      if (key.includes('HOST') || key.includes('URL')) {
        preview = trimmed;
      } else if (trimmed.length > 8) {
        preview = `${trimmed.slice(0, 4)}...${trimmed.slice(-3)}`;
      }

      results.push({
        key,
        isSet: true,
        preview,
      });
    }
  }

  return results;
}
