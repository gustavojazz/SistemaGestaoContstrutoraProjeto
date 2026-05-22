"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"
import type { ActionResult } from "@/types/app"

const dateRegex = /^\d{4}-\d{2}-\d{2}$/

const stageSchema = z.object({
  project_id: z.string().uuid(),
  name: z.string().min(1, "Nome é obrigatório"),
  start_date_planned: z.string().regex(dateRegex).optional().or(z.literal("")),
  end_date_planned: z.string().regex(dateRegex).optional().or(z.literal("")),
  responsible_id: z.string().uuid().optional().or(z.literal("")),
  budget_phase_id: z.string().uuid().optional().or(z.literal("")),
  depends_on: z.string().uuid().optional().or(z.literal("")),
  order_index: z.coerce.number().default(0),
})

async function getProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  return data ? { supabase, profile: data } : null
}

export async function createStage(formData: FormData): Promise<ActionResult> {
  const parsed = stageSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase.from("schedule_stages").insert({
    ...parsed.data,
    start_date_planned: parsed.data.start_date_planned || null,
    end_date_planned: parsed.data.end_date_planned || null,
    responsible_id: parsed.data.responsible_id || null,
    budget_phase_id: parsed.data.budget_phase_id || null,
    depends_on: parsed.data.depends_on || null,
    tenant_id: ctx.profile.tenant_id,
  })

  if (error) return { error: error.message }
  revalidatePath(`/projects/${parsed.data.project_id}/schedule`)
  return { success: true }
}

export async function updateStageProgress(
  id: string,
  completionPct: number,
  projectId: string
): Promise<ActionResult> {
  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer", "foreman"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase
    .from("schedule_stages")
    .update({ completion_pct: Math.min(100, Math.max(0, completionPct)) })
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/schedule`)
  revalidatePath(`/projects/${projectId}`)
  return { success: true }
}

export async function updateStage(id: string, formData: FormData): Promise<ActionResult> {
  const updateSchema = z.object({
    name: z.string().min(1, "Nome é obrigatório"),
    start_date_planned: z.string().regex(dateRegex).optional().or(z.literal("")),
    end_date_planned: z.string().regex(dateRegex).optional().or(z.literal("")),
    responsible_id: z.string().uuid().optional().or(z.literal("")),
    depends_on: z.string().uuid().optional().or(z.literal("")),
  })
  const parsed = updateSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase
    .from("schedule_stages")
    .update({
      name: parsed.data.name,
      start_date_planned: parsed.data.start_date_planned || null,
      end_date_planned: parsed.data.end_date_planned || null,
      responsible_id: parsed.data.responsible_id || null,
      depends_on: parsed.data.depends_on || null,
    })
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  return { success: true }
}

export async function deleteStage(id: string, projectId: string): Promise<ActionResult> {
  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase
    .from("schedule_stages")
    .delete()
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/schedule`)
  return { success: true }
}
