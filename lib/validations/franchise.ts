import { z } from 'zod'

export const franchiseSchema = z.object({
  name: z.string().min(1, { message: 'O nome da franquia é obrigatório' }),
})

export type FranchiseFormData = z.infer<typeof franchiseSchema>
