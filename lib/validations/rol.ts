import { z } from 'zod'

export const rolItemSchema = z.object({
  description: z.string().min(1, { message: 'Descrição da peça é obrigatória' }),
  color: z.string().optional(),
  defect: z.string().optional(),
  observation: z.string().optional(),
})

export const rolSchema = z.object({
  customer_id: z.string().uuid({ message: 'Cliente inválido' }),
  address_id: z.string().uuid({ message: 'Endereço inválido' }).optional(),
  package_id: z.string().uuid({ message: 'Pacote inválido' }),
  notes: z.string().optional(),
  items: z.array(rolItemSchema).min(1, { message: 'Adicione pelo menos uma peça ao rol' }),
})

export type RolFormData = z.infer<typeof rolSchema>
export type RolItemFormData = z.infer<typeof rolItemSchema>
export type RolItemInput = z.infer<typeof rolItemSchema>
