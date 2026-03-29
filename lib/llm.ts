/**
 * Unified LLM provider — supports Anthropic and OpenAI.
 * Set ANTHROPIC_API_KEY or OPENAI_API_KEY (or both) in .env.local.
 * Anthropic is preferred if both are set.
 */

export type Provider = 'anthropic' | 'openai'

export function detectProvider(): Provider {
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic'
  if (process.env.OPENAI_API_KEY) return 'openai'
  throw new Error(
    'No API key found. Add ANTHROPIC_API_KEY or OPENAI_API_KEY to .env.local'
  )
}

export function hasAnyApiKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY)
}

export function getActiveProvider(): Provider | null {
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic'
  if (process.env.OPENAI_API_KEY) return 'openai'
  return null
}

/** Stream a text response token-by-token, calling onToken for each chunk. Returns full text. */
export async function streamText({
  system,
  prompt,
  maxTokens = 400,
  onToken,
}: {
  system: string
  prompt: string
  maxTokens?: number
  onToken: (chunk: string) => void
}): Promise<string> {
  const provider = detectProvider()
  let fullText = ''

  if (provider === 'anthropic') {
    const Anthropic = (await import('@anthropic-ai/sdk')).default
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })
    const stream = client.messages.stream({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: prompt }],
    })
    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        onToken(chunk.delta.text)
        fullText += chunk.delta.text
      }
    }
    return fullText.trim()
  }

  // OpenAI
  const OpenAI = (await import('openai')).default
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })
  const stream = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    max_tokens: maxTokens,
    stream: true,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: prompt },
    ],
  })
  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content || ''
    if (text) {
      onToken(text)
      fullText += text
    }
  }
  return fullText.trim()
}

/** Generate a short text response (agent messages) */
export async function generateText({
  system,
  prompt,
  maxTokens = 400,
}: {
  system: string
  prompt: string
  maxTokens?: number
}): Promise<string> {
  const provider = detectProvider()

  if (provider === 'anthropic') {
    const Anthropic = (await import('@anthropic-ai/sdk')).default
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })
    const res = await client.messages.create({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: prompt }],
    })
    return res.content[0].type === 'text' ? res.content[0].text.trim() : ''
  }

  // OpenAI
  const OpenAI = (await import('openai')).default
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })
  const res = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    max_tokens: maxTokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: prompt },
    ],
  })
  return res.choices[0]?.message?.content?.trim() || ''
}

/** Generate a JSON response (reports, agent generation) */
export async function generateJSON({
  prompt,
  maxTokens = 2000,
}: {
  prompt: string
  maxTokens?: number
}): Promise<string> {
  const provider = detectProvider()

  if (provider === 'anthropic') {
    const Anthropic = (await import('@anthropic-ai/sdk')).default
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })
    const res = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: prompt }],
    })
    return res.content[0].type === 'text' ? res.content[0].text : '{}'
  }

  // OpenAI
  const OpenAI = (await import('openai')).default
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })
  const res = await client.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: maxTokens,
    response_format: { type: 'json_object' },
    messages: [{ role: 'user', content: prompt }],
  })
  return res.choices[0]?.message?.content || '{}'
}
