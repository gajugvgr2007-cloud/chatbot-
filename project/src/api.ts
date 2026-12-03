import { LANGUAGES, SYSTEM_PROMPT, type LanguageCode } from '@/config';

export interface ApiSettings {
  apiKey: string;
  baseURL: string;
  model: string;
}

export const DEFAULT_SETTINGS: ApiSettings = {
  apiKey: '',
  baseURL: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
};

export const PROVIDER_PRESETS: { name: string; baseURL: string; model: string }[] = [
  { name: 'OpenAI', baseURL: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  { name: 'Groq', baseURL: 'https://api.groq.com/openai/v1', model: 'llama-3.1-8b-instant' },
  { name: 'Gemini', baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/', model: 'gemini-2.0-flash' },
];

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class ApiError extends Error {
  kind: 'unauthorized' | 'rate-limit' | 'network' | 'empty' | 'server';
  constructor(kind: ApiError['kind'], message: string) {
    super(message);
    this.kind = kind;
  }
}

export function buildSystemPrompt(language: LanguageCode): string {
  const lang = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
  return `${SYSTEM_PROMPT}\nCurrent reply language: ${lang.promptLine}.`;
}

export function buildContext(messages: ChatMessage[], language: LanguageCode): ChatMessage[] {
  return [{ role: 'system', content: buildSystemPrompt(language) }, ...messages.slice(-10)];
}

export async function sendChatCompletion(
  settings: ApiSettings,
  messages: ChatMessage[],
  language: LanguageCode
): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${settings.baseURL.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey}`,
      },
      body: JSON.stringify({ model: settings.model, messages: buildContext(messages, language) }),
    });
  } catch {
    throw new ApiError(
      'network',
      'Could not reach the AI service. Check your internet connection, the Base URL in API Settings, and that the provider allows browser requests (CORS).'
    );
  }

  if (response.status === 401) {
    throw new ApiError('unauthorized', 'Your API key was rejected (401). Please check it in API Settings.');
  }
  if (response.status === 429) {
    throw new ApiError('rate-limit', 'Rate limit reached (429). Please wait a moment and try again.');
  }
  if (!response.ok) {
    throw new ApiError('server', `The AI service returned an error (${response.status}). Please try again.`);
  }

  let data: { choices?: { message?: { content?: string } }[] };
  try {
    data = await response.json();
  } catch {
    throw new ApiError('server', 'The AI service returned an unexpected response. Please try again.');
  }

  const content = data?.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new ApiError('empty', 'The AI returned an empty response. Please try rephrasing your question.');
  }
  return content;
}
