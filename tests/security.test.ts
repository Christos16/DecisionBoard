import { describe, expect, it } from 'vitest'
import { rateLimit, verifyShareToken } from '../lib/security'

describe('security helpers', () => {
  it('accepts the correct share token', () => {
    const simulation = { shareToken: 'secret-token' }

    expect(verifyShareToken(simulation, 'secret-token')).toBe(true)
    expect(verifyShareToken(simulation, 'wrong-token')).toBe(false)
    expect(verifyShareToken(simulation, null)).toBe(false)
  })

  it('limits repeated requests from the same IP', () => {
    const ip = `test-ip-${Date.now()}`

    for (let i = 0; i < 5; i++) {
      expect(rateLimit(ip).allowed).toBe(true)
    }

    const limited = rateLimit(ip)
    expect(limited.allowed).toBe(false)
    expect(limited.retryAfterSeconds).toBeGreaterThan(0)
  })
})
