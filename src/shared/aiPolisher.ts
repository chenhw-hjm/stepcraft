import { AIConfig, AIProvider, Guide } from './types';

export const AI_PROVIDER_PRESETS: Record<
  AIProvider,
  { label: string; baseUrl: string; model: string; requiresKey: boolean }
> = {
  deepseek: {
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    requiresKey: true,
  },
  openai: {
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    requiresKey: true,
  },
  gemini: {
    label: 'Gemini (OpenAI Compat)',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: 'gemini-2.5-flash',
    requiresKey: true,
  },
  ollama: {
    label: 'Ollama (Local)',
    baseUrl: 'http://localhost:11434/v1',
    model: 'qwen2.5:7b',
    requiresKey: false,
  },
  custom: {
    label: 'Custom OpenAI-Compat',
    baseUrl: 'https://api.siliconflow.cn/v1',
    model: 'Qwen/Qwen2.5-7B-Instruct',
    requiresKey: true,
  },
};

export interface PolishedGuidePatch {
  title: string;
  description: string;
  steps: { id: string; title: string; description: string; tip?: string }[];
}

function buildSystemPrompt(mode: 'polish' | 'translate', targetLang: string, tone: string): string {
  if (mode === 'translate') {
    return `You are a technical writer. Translate the SOP guide JSON fields (title, description, and each step's title, description, tip) into ${targetLang}. Return STRICT JSON with the exact shape: {"title":"...","description":"...","steps":[{"id":"...","title":"...","description":"...","tip":"..."}]}. Preserve every step id exactly.`;
  }
  return `You are a senior product documentation specialist. Polish this browser SOP guide in a ${tone} tone so every step is crystal clear, scannable, and action-oriented. Keep the same language as the input. Return STRICT JSON only with the shape: {"title":"...","description":"...","steps":[{"id":"...","title":"...","description":"...","tip":"..."}]}. Preserve every step id exactly.`;
}

export async function runAIPolish(
  guide: Guide,
  config: AIConfig,
  mode: 'polish' | 'translate',
  targetLang = 'English',
): Promise<PolishedGuidePatch> {
  const preset = AI_PROVIDER_PRESETS[config.provider];
  if (preset.requiresKey && !config.apiKey.trim()) {
    throw new Error('Please configure your API key first.');
  }

  const endpoint = `${config.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const payload = {
    title: guide.title,
    description: guide.description,
    steps: guide.steps.map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      tip: s.tip || '',
    })),
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(config.apiKey.trim() ? { Authorization: `Bearer ${config.apiKey.trim()}` } : {}),
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.3,
      messages: [
        { role: 'system', content: buildSystemPrompt(mode, targetLang, config.tone) },
        { role: 'user', content: JSON.stringify(payload) },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`AI request failed (${res.status}): ${errText.slice(0, 140)}`);
  }

  const data = await res.json();
  const rawContent: string = data?.choices?.[0]?.message?.content || '';
  const cleaned = rawContent.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  const parsed = JSON.parse(cleaned) as PolishedGuidePatch;
  if (!parsed?.title || !Array.isArray(parsed.steps)) {
    throw new Error('Unexpected AI response format.');
  }
  return parsed;
}
