"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"
import type { ActionResult } from "@/types/app"

const dailyLogSchema = z.object({
  project_id: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  weather: z.enum(["sunny", "cloudy", "rainy", "stopped"]).optional(),
  activities: z.string().optional(),
  issues: z.string().optional(),
  notes: z.string().optional(),
})

async function getProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  return data ? { supabase, profile: data, userId: user.id } : null
}

export async function createOrUpdateDailyLog(formData: FormData): Promise<ActionResult> {
  const parsed = dailyLogSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer", "foreman"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  // Verificar se já existe um log para este dia
  const { data: existing } = await ctx.supabase
    .from("daily_logs")
    .select("id")
    .eq("project_id", parsed.data.project_id)
    .eq("date", parsed.data.date)
    .maybeSingle()

  if (existing) {
    const { error } = await ctx.supabase
      .from("daily_logs")
      .update({
        weather: parsed.data.weather,
        activities: parsed.data.activities,
        issues: parsed.data.issues,
        notes: parsed.data.notes,
        tenant_id: ctx.profile.tenant_id,
      })
      .eq("id", existing.id)
      .eq("tenant_id", ctx.profile.tenant_id)

    if (error) return { error: error.message }
    revalidatePath(`/projects/${parsed.data.project_id}/diary`)
    return { success: true, data: { id: existing.id } }
  }

  const { data, error } = await ctx.supabase
    .from("daily_logs")
    .insert({ ...parsed.data, tenant_id: ctx.profile.tenant_id, created_by: ctx.userId })
    .select("id")
    .single()

  if (error) return { error: error.message }
  revalidatePath(`/projects/${parsed.data.project_id}/diary`)
  return { success: true, data: { id: data.id } }
}

export async function addPhoto(
  projectId: string,
  dailyLogId: string | null,
  storagePath: string,
  caption?: string
): Promise<ActionResult> {
  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer", "foreman"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase.from("project_photos").insert({
    project_id: projectId,
    tenant_id: ctx.profile.tenant_id,
    daily_log_id: dailyLogId,
    storage_path: storagePath,
    caption: caption ?? null,
    created_by: ctx.userId,
  })

  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/diary`)
  revalidatePath(`/projects/${projectId}/photos`)
  return { success: true }
}

export async function deletePhoto(id: string, projectId: string): Promise<ActionResult> {
  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  // Buscar o storage_path para deletar do Storage também
  const { data: photo } = await ctx.supabase
    .from("project_photos")
    .select("storage_path")
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)
    .single()

  if (photo) {
    await ctx.supabase.storage.from("photos").remove([photo.storage_path])
  }

  const { error } = await ctx.supabase
    .from("project_photos")
    .delete()
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/photos`)
  return { success: true }
}
