import { afterEach, describe, expect, it } from 'vitest'
import { detectProvider, getActiveProvider, hasAnyApiKey } from '../lib/llm'

const originalAnthropic = process.env.ANTHROPIC_API_KEY
const originalOpenAI = process.env.OPENAI_API_KEY

afterEach(() => {
  process.env.ANTHROPIC_API_KEY = originalAnthropic
  process.env.OPENAI_API_KEY = originalOpenAI
})

describe('llm provider selection', () => {
  it('prefers Anthropic when both keys exist', () => {
    process.env.ANTHROPIC_API_KEY = 'ant-key'
    process.env.OPENAI_API_KEY = 'openai-key'

    expect(hasAnyApiKey()).toBe(true)
    expect(getActiveProvider()).toBe('anthropic')
    expect(detectProvider()).toBe('anthropic')
  })

  it('uses OpenAI when Anthropic is absent', () => {
    delete process.env.ANTHROPIC_API_KEY
    process.env.OPENAI_API_KEY = 'openai-key'

    expect(hasAnyApiKey()).toBe(true)
    expect(getActiveProvider()).toBe('openai')
    expect(detectProvider()).toBe('openai')
  })

  it('throws when no provider key is set', () => {
    delete process.env.ANTHROPIC_API_KEY
    delete process.env.OPENAI_API_KEY

    expect(hasAnyApiKey()).toBe(false)
    expect(getActiveProvider()).toBeNull()
    expect(() => detectProvider()).toThrow(/No API key found/)
  })
})
