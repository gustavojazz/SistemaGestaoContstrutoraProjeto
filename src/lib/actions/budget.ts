"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"
import type { ActionResult } from "@/types/app"

const phaseSchema = z.object({
  project_id: z.string().uuid(),
  name: z.string().min(1, "Nome é obrigatório"),
  order_index: z.coerce.number().default(0),
  weight: z.coerce.number().min(0).default(1),
})

const itemSchema = z.object({
  phase_id: z.string().uuid(),
  project_id: z.string().uuid().optional(),
  description: z.string().min(1, "Descrição é obrigatória"),
  unit: z.string().min(1, "Unidade é obrigatória"),
  quantity: z.coerce.number().min(0),
  unit_cost: z.coerce.number().min(0),
})

async function getProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  return data ? { supabase, profile: data } : null
}

export async function createPhase(formData: FormData): Promise<ActionResult> {
  const parsed = phaseSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase.from("budget_phases").insert({
    ...parsed.data,
    tenant_id: ctx.profile.tenant_id,
  })

  if (error) return { error: error.message }
  revalidatePath(`/projects/${parsed.data.project_id}/budget`)
  return { success: true }
}

export async function updatePhase(id: string, formData: FormData): Promise<ActionResult> {
  const updateSchema = z.object({
    name: z.string().min(1, "Nome é obrigatório"),
    weight: z.coerce.number().min(0),
  })
  const parsed = updateSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase
    .from("budget_phases")
    .update(parsed.data)
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  return { success: true }
}

export async function deletePhase(id: string, projectId: string): Promise<ActionResult> {
  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase
    .from("budget_phases")
    .delete()
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/budget`)
  return { success: true }
}

export async function createItem(formData: FormData): Promise<ActionResult> {
  const parsed = itemSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { project_id, ...insertData } = parsed.data

  const { error } = await ctx.supabase.from("budget_items").insert({
    ...insertData,
    tenant_id: ctx.profile.tenant_id,
  })

  if (error) return { error: error.message }
  if (project_id) revalidatePath(`/projects/${project_id}/budget`)
  return { success: true }
}

export async function updateItem(id: string, formData: FormData): Promise<ActionResult> {
  const updateSchema = z.object({
    description: z.string().min(1, "Descrição é obrigatória"),
    unit: z.string().min(1, "Unidade é obrigatória"),
    quantity: z.coerce.number().min(0),
    unit_cost: z.coerce.number().min(0),
  })
  const parsed = updateSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase
    .from("budget_items")
    .update(parsed.data)
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  return { success: true }
}

export async function deleteItem(id: string): Promise<ActionResult> {
  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase
    .from("budget_items")
    .delete()
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  return { success: true }
}
