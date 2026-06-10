import { z } from 'zod'

/**
 * Política única de senha para criação/troca (login não valida tamanho —
 * autenticação é responsabilidade do servidor e senhas antigas podem ser menores).
 */
export const passwordSchema = z
  .string()
  .min(8, { message: 'Senha deve ter pelo menos 8 caracteres' })

export const loginSchema = z.object({
  email: z.string().email({ message: 'E-mail inválido' }),
  password: z.string().min(1, { message: 'Senha é obrigatória' }),
})

export type LoginFormData = z.infer<typeof loginSchema>
