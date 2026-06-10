import { describe, it, expect } from 'vitest'
import { loginSchema, passwordSchema } from '../auth'

describe('loginSchema', () => {
  it('accepts valid email and password', () => {
    const result = loginSchema.safeParse({
      email: 'user@example.com',
      password: 'secret123',
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid email', () => {
    const result = loginSchema.safeParse({
      email: 'not-an-email',
      password: 'secret123',
    })
    expect(result.success).toBe(false)
  })

  it('rejects empty password', () => {
    const result = loginSchema.safeParse({
      email: 'user@example.com',
      password: '',
    })
    expect(result.success).toBe(false)
  })

  it('accepts short passwords on login (legacy accounts authenticate server-side)', () => {
    const result = loginSchema.safeParse({
      email: 'user@example.com',
      password: '123',
    })
    expect(result.success).toBe(true)
  })
})

describe('passwordSchema', () => {
  it('rejects passwords shorter than 8 characters', () => {
    expect(passwordSchema.safeParse('1234567').success).toBe(false)
  })

  it('accepts passwords with 8 or more characters', () => {
    expect(passwordSchema.safeParse('12345678').success).toBe(true)
  })
})
