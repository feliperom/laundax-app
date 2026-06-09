import { describe, it, expect } from 'vitest'
import { customerSchema, addressSchema } from '../customer'

describe('customerSchema', () => {
  it('accepts valid customer', () => {
    const result = customerSchema.safeParse({
      name: 'João Silva',
      phone: '11999999999',
      email: 'joao@example.com',
    })
    expect(result.success).toBe(true)
  })

  it('accepts customer without optional fields', () => {
    const result = customerSchema.safeParse({ name: 'Maria' })
    expect(result.success).toBe(true)
  })

  it('rejects empty name', () => {
    const result = customerSchema.safeParse({ name: '' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid email when provided', () => {
    const result = customerSchema.safeParse({
      name: 'João',
      email: 'not-an-email',
    })
    expect(result.success).toBe(false)
  })

  it('accepts empty string email (form cleared state)', () => {
    const result = customerSchema.safeParse({ name: 'João', email: '' })
    expect(result.success).toBe(true)
  })
})

describe('addressSchema', () => {
  const validAddress = {
    label: 'Casa',
    street: 'Rua das Flores',
    number: '123',
    city: 'São Paulo',
    state: 'SP',
    zip_code: '01310-100',
  }

  it('accepts valid address', () => {
    const result = addressSchema.safeParse(validAddress)
    expect(result.success).toBe(true)
  })

  it('rejects state with more than 2 characters', () => {
    const result = addressSchema.safeParse({ ...validAddress, state: 'SPP' })
    expect(result.success).toBe(false)
  })

  it('rejects state with less than 2 characters', () => {
    const result = addressSchema.safeParse({ ...validAddress, state: 'S' })
    expect(result.success).toBe(false)
  })

  it('rejects missing required fields', () => {
    const result = addressSchema.safeParse({ label: 'Casa' })
    expect(result.success).toBe(false)
  })

  it('accepts address without optional complement and neighborhood', () => {
    const result = addressSchema.safeParse({
      ...validAddress,
      complement: undefined,
      neighborhood: undefined,
    })
    expect(result.success).toBe(true)
  })
})
