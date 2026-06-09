import { z } from 'zod'

export const packageSchema = z.object({
  name: z.string().min(1, { message: 'Nome é obrigatório' }),
  description: z.string().optional(),
  price_cents: z
    .number()
    .int({ message: 'Preço deve ser um número inteiro (em centavos)' })
    .min(0, { message: 'Preço não pode ser negativo' }),
  active: z.boolean().default(true),
})

export type PackageFormData = z.infer<typeof packageSchema>
