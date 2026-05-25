"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"
import { dbErrorMessage } from "@/lib/utils"
import type { ActionResult } from "@/types/app"

const supplierSchema = z.object({
  name: z.string().min(2, "Nome é obrigatório"),
  document: z.string().optional(),
  email: z.string().email("E-mail inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  type: z.enum(["material", "service", "both"]).optional(),
})

async function getProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  return data ? { supabase, profile: data } : null
}

export async function createSupplierWithState(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const result = await createSupplier(formData)
  if (result.success) redirect("/suppliers")
  return result
}

export async function createSupplier(formData: FormData): Promise<ActionResult> {
  const parsed = supplierSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx) return { error: "Não autorizado" }
  if (!["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase.from("suppliers").insert({
    ...parsed.data,
    email: parsed.data.email || null,
    type: parsed.data.type ?? null,
    tenant_id: ctx.profile.tenant_id,
  })

  if (error) return { error: dbErrorMessage(error.message) }
  revalidatePath("/suppliers")
  return { success: true }
}

export async function updateSupplier(id: string, formData: FormData): Promise<ActionResult> {
  const parsed = supplierSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx) return { error: "Não autorizado" }
  if (!["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { data, error } = await ctx.supabase
    .from("suppliers")
    .update({ ...parsed.data, email: parsed.data.email || null, type: parsed.data.type ?? null })
    .eq("id", id)
    .eq("tenant_id", ctx.profile.tenant_id)
    .select("id")

  if (error) return { error: dbErrorMessage(error.message) }
  if (!data || data.length === 0) return { error: "Fornecedor não encontrado" }
  revalidatePath("/suppliers")
  return { success: true }
}
