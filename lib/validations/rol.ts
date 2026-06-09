import { z } from 'zod'

export const rolSchema = z.object({
  customer_id: z.string().uuid({ message: 'Cliente inválido' }),
  address_id: z.string().uuid({ message: 'Endereço inválido' }).optional(),
  package_id: z.string().uuid({ message: 'Pacote inválido' }),
  notes: z.string().optional(),
})

export const rolItemSchema = z.object({
  description: z.string().min(1, { message: 'Descrição da peça é obrigatória' }),
  color: z.string().optional(),
  defect: z.string().optional(),
  observation: z.string().optional(),
})

export type RolFormData = z.infer<typeof rolSchema>
export type RolItemFormData = z.infer<typeof rolItemSchema>
