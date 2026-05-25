import { z } from "zod"

const optionalDate = z.preprocess(
  (v) => (v === "" ? undefined : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida").optional()
)

const optionalMoney = z.preprocess(
  (v) => (v === "" ? undefined : v),
  z.coerce.number().min(0, "Deve ser maior ou igual a zero").optional()
)

export const projectSchema = z.object({
  name: z.string().min(2, "Nome da obra é obrigatório"),
  address: z.string().optional(),
  type: z.enum(["residential", "commercial", "renovation", "other"]).optional(),
  client_id: z.string().uuid().optional().or(z.literal("")),
  start_date: optionalDate,
  end_date_planned: optionalDate,
  total_budget: optionalMoney,
  contract_value: optionalMoney,
  description: z.string().optional(),
})

export type ProjectInput = z.infer<typeof projectSchema>
