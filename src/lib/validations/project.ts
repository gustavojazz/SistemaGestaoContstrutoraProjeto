import { z } from "zod"

export const projectSchema = z.object({
  name: z.string().min(2, "Nome da obra é obrigatório"),
  address: z.string().optional(),
  type: z.enum(["residential", "commercial", "renovation", "other"]).optional(),
  client_id: z.string().uuid().optional().or(z.literal("")),
  start_date: z.string().optional(),
  end_date_planned: z.string().optional(),
  total_budget: z.coerce.number().min(0).optional(),
  contract_value: z.coerce.number().min(0).optional(),
  description: z.string().optional(),
})

export type ProjectInput = z.infer<typeof projectSchema>
