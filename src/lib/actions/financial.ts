"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"
import type { ActionResult } from "@/types/app"

const dateRegex = /^\d{4}-\d{2}-\d{2}$/

const entrySchema = z.object({
  project_id: z.string().uuid(),
  type: z.enum(["expense", "income"]),
  category: z.string().min(1),
  description: z.string().min(1),
  amount: z.coerce.number().positive("Valor deve ser positivo"),
  date: z.string().regex(dateRegex, "Data inválida"),
  due_date: z.string().regex(dateRegex).optional().or(z.literal("")),
  status: z.enum(["pending", "paid", "cancelled"]).default("pending"),
  payment_method: z.string().optional(),
  supplier_id: z.string().uuid().optional().or(z.literal("")),
  schedule_stage_id: z.string().uuid().optional().or(z.literal("")),
})

const receivableSchema = z.object({
  project_id: z.string().uuid(),
  description: z.string().min(1),
  amount: z.coerce.number().positive(),
  due_date: z.string().regex(dateRegex, "Data inválida"),
  status: z.enum(["pending", "received", "overdue", "cancelled"]).default("pending"),
})

async function getProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  return data ? { supabase, profile: data, userId: user.id } : null
}

export async function createEntry(formData: FormData): Promise<ActionResult> {
  const parsed = entrySchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase.from("financial_entries").insert({
    ...parsed.data,
    due_date: parsed.data.due_date || null,
    supplier_id: parsed.data.supplier_id || null,
    schedule_stage_id: parsed.data.schedule_stage_id || null,
    tenant_id: ctx.profile.tenant_id,
    created_by: ctx.userId,
  })

  if (error) return { error: error.message }
  revalidatePath(`/projects/${parsed.data.project_id}/financial`)
  return { success: true }
}

export async function updateEntryStatus(
  id: string,
  status: "pending" | "paid" | "cancelled",
  projectId: string
): Promise<ActionResult> {
  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const paidAt = status === "paid" ? new Date().toISOString().split("T")[0] : null

  const { error } = await ctx.supabase
    .from("financial_entries")
    .update({ status, paid_at: paidAt })
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/financial`)
  return { success: true }
}

export async function deleteEntry(id: string, projectId: string): Promise<ActionResult> {
  const ctx = await getProfile()
  if (!ctx || ctx.profile.role !== "admin") return { error: "Apenas admins podem excluir lançamentos" }

  const { data: entry } = await ctx.supabase
    .from("financial_entries")
    .select("auto_generated")
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)
    .single()

  if (entry?.auto_generated) {
    return { error: "Lançamentos gerados automaticamente não podem ser excluídos diretamente. Exclua o apontamento ou compra de origem." }
  }

  const { error } = await ctx.supabase
    .from("financial_entries")
    .delete()
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/financial`)
  return { success: true }
}

export async function createReceivable(formData: FormData): Promise<ActionResult> {
  const parsed = receivableSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase.from("receivables").insert({
    ...parsed.data,
    tenant_id: ctx.profile.tenant_id,
    created_by: ctx.userId,
  })

  if (error) return { error: error.message }
  revalidatePath(`/projects/${parsed.data.project_id}/financial`)
  return { success: true }
}

export async function markReceivableReceived(id: string, projectId: string): Promise<ActionResult> {
  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase
    .from("receivables")
    .update({ status: "received", received_at: new Date().toISOString().split("T")[0] })
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/financial`)
  return { success: true }
}
