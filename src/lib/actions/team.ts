"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"
import type { ActionResult } from "@/types/app"

const employeeSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  document: z.string().optional(),
  role: z.string().optional(),
  employment_type: z.enum(["clt", "autonomous", "contractor"]).optional(),
  daily_rate: z.coerce.number().min(0).optional(),
  hourly_rate: z.coerce.number().min(0).optional(),
})

const timeEntrySchema = z.object({
  project_id: z.string().uuid(),
  employee_id: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  full_day: z.coerce.boolean().default(true),
  hours: z.coerce.number().min(0).optional(),
  notes: z.string().optional(),
})

async function getProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  return data ? { supabase, profile: data, userId: user.id } : null
}

export async function createEmployee(formData: FormData): Promise<ActionResult> {
  const parsed = employeeSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase.from("employees").insert({
    ...parsed.data,
    tenant_id: ctx.profile.tenant_id,
  })

  if (error) return { error: error.message }
  revalidatePath("/employees")
  return { success: true }
}

export async function updateEmployee(id: string, formData: FormData): Promise<ActionResult> {
  const parsed = employeeSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase
    .from("employees")
    .update(parsed.data)
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  revalidatePath("/employees")
  return { success: true }
}

export async function createTimeEntry(formData: FormData): Promise<ActionResult> {
  const parsed = timeEntrySchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer", "foreman"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  // Buscar dados do funcionário para calcular o custo
  const { data: employee } = await ctx.supabase
    .from("employees")
    .select("daily_rate, hourly_rate")
    .eq("id", parsed.data.employee_id)
    .single()

  let cost: number | null = null
  if (employee) {
    if (parsed.data.full_day && employee.daily_rate) {
      cost = employee.daily_rate
    } else if (!parsed.data.full_day && parsed.data.hours && employee.hourly_rate) {
      cost = parsed.data.hours * employee.hourly_rate
    }
  }

  const { error } = await ctx.supabase.from("time_entries").insert({
    ...parsed.data,
    hours: parsed.data.full_day ? null : parsed.data.hours,
    cost,
    tenant_id: ctx.profile.tenant_id,
    created_by: ctx.userId,
  })

  if (error) return { error: error.message }
  revalidatePath(`/projects/${parsed.data.project_id}/team`)
  return { success: true }
}

export async function deleteTimeEntry(id: string, projectId: string): Promise<ActionResult> {
  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase
    .from("time_entries")
    .delete()
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: error.message }
  revalidatePath(`/projects/${projectId}/team`)
  return { success: true }
}
