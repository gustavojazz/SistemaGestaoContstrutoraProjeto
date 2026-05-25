"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"
import { dbErrorMessage } from "@/lib/utils"
import type { ActionResult } from "@/types/app"

const clientSchema = z.object({
  name: z.string().min(2, "Nome é obrigatório"),
  document: z.string().optional(),
  email: z.string().email("E-mail inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
})

async function getProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  return data ? { supabase, profile: data, userId: user.id } : null
}

export async function createClientAction(formData: FormData): Promise<ActionResult> {
  const parsed = clientSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx) return { error: "Não autorizado" }
  if (!["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase.from("clients").insert({
    ...parsed.data,
    email: parsed.data.email || null,
    tenant_id: ctx.profile.tenant_id,
  })

  if (error) return { error: dbErrorMessage(error.message) }
  revalidatePath("/clients")
  return { success: true }
}

export async function updateClientAction(id: string, formData: FormData): Promise<ActionResult> {
  const parsed = clientSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx) return { error: "Não autorizado" }
  if (!["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase
    .from("clients")
    .update({ ...parsed.data, email: parsed.data.email || null })
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)

  if (error) return { error: dbErrorMessage(error.message) }
  revalidatePath("/clients")
  revalidatePath(`/clients/${id}`)
  return { success: true }
}
