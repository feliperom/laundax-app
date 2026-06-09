import { describe, it, expect } from 'vitest'
import { rolSchema, rolItemSchema } from '../rol'

describe('rolSchema', () => {
  it('accepts valid rol', () => {
    const result = rolSchema.safeParse({
      customer_id: '550e8400-e29b-41d4-a716-446655440000',
      package_id: '550e8400-e29b-41d4-a716-446655440001',
      items: [{ description: 'Camisa' }],
    })
    expect(result.success).toBe(true)
  })

  it('rejects missing customer_id', () => {
    const result = rolSchema.safeParse({
      package_id: '550e8400-e29b-41d4-a716-446655440001',
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid UUID for customer_id', () => {
    const result = rolSchema.safeParse({
      customer_id: 'not-a-uuid',
      package_id: '550e8400-e29b-41d4-a716-446655440001',
    })
    expect(result.success).toBe(false)
  })

  it('accepts optional address_id and notes', () => {
    const result = rolSchema.safeParse({
      customer_id: '550e8400-e29b-41d4-a716-446655440000',
      package_id: '550e8400-e29b-41d4-a716-446655440001',
      address_id: '550e8400-e29b-41d4-a716-446655440002',
      notes: 'Entregar até sexta',
      items: [{ description: 'Camisa' }],
    })
    expect(result.success).toBe(true)
  })
})

describe('rolItemSchema', () => {
  it('accepts valid rol item', () => {
    const result = rolItemSchema.safeParse({
      description: 'Camisa azul',
      color: 'azul',
    })
    expect(result.success).toBe(true)
  })

  it('accepts rol item with only description', () => {
    const result = rolItemSchema.safeParse({ description: 'Calça jeans' })
    expect(result.success).toBe(true)
  })

  it('rejects empty description', () => {
    const result = rolItemSchema.safeParse({ description: '' })
    expect(result.success).toBe(false)
  })

  it('accepts optional color, defect, and observation', () => {
    const result = rolItemSchema.safeParse({
      description: 'Blusa',
      color: 'vermelho',
      defect: 'mancha',
      observation: 'lavar a seco',
    })
    expect(result.success).toBe(true)
  })
})
