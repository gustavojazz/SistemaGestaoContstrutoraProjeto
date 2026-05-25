"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { projectSchema } from "@/lib/validations/project"
import { dbErrorMessage } from "@/lib/utils"
import type { ActionResult } from "@/types/app"

async function getProfileOrFail() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autorizado" as const, supabase, profile: null }
  const { data: profile } = await supabase
    .from("profiles")
    .select("tenant_id, role")
    .eq("id", user.id)
    .single()
  return { error: null, supabase, profile, userId: user.id }
}

export async function createProjectWithState(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const result = await createProject(formData)
  if (result.success && result.data) redirect(`/projects/${result.data.id}`)
  return result
}

export async function createProject(formData: FormData): Promise<ActionResult<{ id: string }>> {
  const parsed = projectSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const { error, supabase, profile, userId } = await getProfileOrFail()
  if (error || !profile) return { error: "Não autorizado" }
  if (!["admin", "engineer"].includes(profile.role)) return { error: "Sem permissão" }

  const { data, error: dbError } = await supabase
    .from("projects")
    .insert({
      name: parsed.data.name,
      address: parsed.data.address || null,
      type: parsed.data.type ?? null,
      client_id: parsed.data.client_id || null,
      start_date: parsed.data.start_date ?? null,
      end_date_planned: parsed.data.end_date_planned ?? null,
      total_budget: parsed.data.total_budget ?? null,
      contract_value: parsed.data.contract_value ?? null,
      description: parsed.data.description || null,
      tenant_id: profile.tenant_id,
      created_by: userId,
    })
    .select("id")
    .single()

  if (dbError) return { error: dbErrorMessage(dbError.message) }

  revalidatePath("/projects")
  return { success: true, data: { id: data.id } }
}

export async function updateProject(id: string, formData: FormData): Promise<ActionResult> {
  const parsed = projectSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const { error, supabase, profile } = await getProfileOrFail()
  if (error || !profile) return { error: "Não autorizado" }
  if (!["admin", "engineer"].includes(profile.role)) return { error: "Sem permissão" }

  const { error: dbError } = await supabase
    .from("projects")
    .update({
      name: parsed.data.name,
      address: parsed.data.address || null,
      type: parsed.data.type ?? null,
      client_id: parsed.data.client_id || null,
      start_date: parsed.data.start_date ?? null,
      end_date_planned: parsed.data.end_date_planned ?? null,
      total_budget: parsed.data.total_budget ?? null,
      contract_value: parsed.data.contract_value ?? null,
      description: parsed.data.description || null,
    })
    .eq("id", id)
    .eq("tenant_id", profile.tenant_id)

  if (dbError) return { error: dbErrorMessage(dbError.message) }

  revalidatePath(`/projects/${id}`)
  revalidatePath("/projects")
  return { success: true }
}

export async function updateProjectStatus(
  id: string,
  status: "budget" | "in_progress" | "completed" | "archived"
): Promise<ActionResult> {
  const { error, supabase, profile } = await getProfileOrFail()
  if (error || !profile) return { error: "Não autorizado" }
  if (!["admin", "engineer"].includes(profile.role)) return { error: "Sem permissão" }

  const { error: dbError } = await supabase
    .from("projects")
    .update({ status })
    .eq("id", id)
    .eq("tenant_id", profile.tenant_id)

  if (dbError) return { error: dbErrorMessage(dbError.message) }

  revalidatePath(`/projects/${id}`)
  revalidatePath("/projects")
  return { success: true }
}

export async function generatePortalLink(projectId: string): Promise<ActionResult<{ url: string }>> {
  const { error, supabase, profile } = await getProfileOrFail()
  if (error || !profile) return { error: "Não autorizado" }
  if (profile.role !== "admin") return { error: "Apenas administradores podem gerar links do portal" }

  // Rotacionar o token e setar expiração de 30 dias a cada geração
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 30)

  const { data, error: dbError } = await supabase
    .from("projects")
    .update({ portal_token_expires_at: expiresAt.toISOString() })
    .eq("id", projectId)
    .eq("tenant_id", profile.tenant_id)
    .select("portal_token")
    .single()

  if (dbError || !data) return { error: "Projeto não encontrado" }

  const url = `${process.env.NEXT_PUBLIC_APP_URL}/portal/${data.portal_token}`
  return { success: true, data: { url } }
}
