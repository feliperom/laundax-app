import { describe, it, expect } from 'vitest'
import { packageSchema } from '../package'

describe('packageSchema', () => {
  it('accepts valid package', () => {
    const result = packageSchema.safeParse({
      name: 'Pacote Basico',
      price_cents: 2990,
      active: true,
    })
    expect(result.success).toBe(true)
  })

  it('accepts package without optional description', () => {
    const result = packageSchema.safeParse({
      name: 'Pacote Basico',
      price_cents: 0,
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty name', () => {
    const result = packageSchema.safeParse({ name: '', price_cents: 1000 })
    expect(result.success).toBe(false)
  })

  it('rejects negative price', () => {
    const result = packageSchema.safeParse({ name: 'Pacote', price_cents: -1 })
    expect(result.success).toBe(false)
  })

  it('rejects non-integer price', () => {
    const result = packageSchema.safeParse({ name: 'Pacote', price_cents: 9.99 })
    expect(result.success).toBe(false)
  })
})
