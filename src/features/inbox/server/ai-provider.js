import { generateGeminiText, geminiModel, isGeminiConfigured } from './gemini-client';
import { generateGroqText, groqModel, isGroqConfigured } from './groq-client';

const PROVIDERS = [
  { id: 'groq', label: 'Groq', configured: isGroqConfigured, model: groqModel, generate: generateGroqText },
  { id: 'gemini', label: 'Google Gemini', configured: isGeminiConfigured, model: geminiModel, generate: generateGeminiText }
];

/** The provider that drafts replies: Groq when its key is set, otherwise Gemini, otherwise none. */
export function draftProvider() {
  return PROVIDERS.find( provider => provider.configured() ) || null;
}

/** What the inbox tells the owner before any customer text leaves the server. */
export function draftProviderInfo() {
  const provider = draftProvider();
  return provider ? { configured: true, id: provider.id, label: provider.label, model: provider.model() } : { configured: false };
}
