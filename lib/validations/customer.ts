import { z } from 'zod'

export const customerSchema = z.object({
  name: z.string().min(1, { message: 'Nome é obrigatório' }),
  phone: z.string().optional(),
  franchise_id: z.string().uuid({ message: 'Franquia inválida' }).optional(),
  email: z
    .string()
    .email({ message: 'E-mail inválido' })
    .optional()
    .or(z.literal('')),
})

export const addressSchema = z.object({
  label: z.string().min(1, { message: 'Rótulo é obrigatório' }).default('Principal'),
  street: z.string().min(1, { message: 'Rua é obrigatória' }),
  number: z.string().min(1, { message: 'Número é obrigatório' }),
  complement: z.string().optional(),
  neighborhood: z.string().optional(),
  city: z.string().min(1, { message: 'Cidade é obrigatória' }),
  state: z.string().length(2, { message: 'Estado deve ter 2 caracteres' }),
  zip_code: z.string().min(1, { message: 'CEP é obrigatório' }),
})

export type CustomerFormData = z.infer<typeof customerSchema>
export type AddressFormData = z.infer<typeof addressSchema>
