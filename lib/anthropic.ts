// Kept for backwards compatibility — use lib/llm.ts for new code
export { hasAnyApiKey as hasApiKey } from './llm'

export function getAnthropicClient() {
  throw new Error('Use generateText/generateJSON from lib/llm.ts instead')
}
