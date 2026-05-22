import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
})

export const registerSchema = z.object({
  companyName: z.string().min(2, "Nome da empresa é obrigatório"),
  cnpj: z.string().optional(),
  name: z.string().min(2, "Seu nome é obrigatório"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Senhas não conferem",
  path: ["confirmPassword"],
})

export const inviteAcceptSchema = z.object({
  token: z.string().uuid(),
  name: z.string().min(2, "Seu nome é obrigatório"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Senhas não conferem",
  path: ["confirmPassword"],
})

export const inviteCreateSchema = z.object({
  email: z.string().email("E-mail inválido"),
  role: z.enum(["admin", "engineer", "foreman", "client"]),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type InviteAcceptInput = z.infer<typeof inviteAcceptSchema>
export type InviteCreateInput = z.infer<typeof inviteCreateSchema>
