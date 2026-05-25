"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"
import { dbErrorMessage } from "@/lib/utils"
import type { ActionResult } from "@/types/app"

const materialSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  unit: z.string().min(1, "Unidade é obrigatória"),
  category: z.string().optional(),
  min_stock: z.coerce.number().min(0).default(0),
})

const dateRegex = /^\d{4}-\d{2}-\d{2}$/

const purchaseSchema = z.object({
  project_id: z.string().uuid(),
  supplier_id: z.string().uuid().optional().or(z.literal("")),
  schedule_stage_id: z.string().uuid().optional().or(z.literal("")),
  purchase_date: z.string().regex(dateRegex, "Data inválida"),
  invoice_number: z.string().optional(),
})

const purchaseItemSchema = z.object({
  material_id: z.string().uuid(),
  quantity: z.coerce.number().positive(),
  unit_cost: z.coerce.number().positive(),
})

const usageSchema = z.object({
  project_id: z.string().uuid(),
  material_id: z.string().uuid(),
  schedule_stage_id: z.string().uuid().optional().or(z.literal("")),
  quantity: z.coerce.number().positive(),
  date: z.string().regex(dateRegex, "Data inválida"),
  notes: z.string().optional(),
})

async function getProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  return data ? { supabase, profile: data, userId: user.id } : null
}

export async function createMaterialWithState(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const result = await createMaterial(formData)
  if (result.success) redirect("/materials")
  return result
}

export async function createMaterial(formData: FormData): Promise<ActionResult> {
  const parsed = materialSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase.from("materials").insert({
    ...parsed.data,
    tenant_id: ctx.profile.tenant_id,
  })

  if (error) return { error: dbErrorMessage(error.message) }
  revalidatePath("/materials")
  return { success: true }
}

export async function createPurchase(
  purchaseData: FormData,
  items: Array<{ material_id: string; quantity: number; unit_cost: number }>
): Promise<ActionResult> {
  const parsedPurchase = purchaseSchema.safeParse(Object.fromEntries(purchaseData))
  if (!parsedPurchase.success) return { error: parsedPurchase.error.flatten().fieldErrors as Record<string, string[]> }

  const parsedItems = items.map((item) => purchaseItemSchema.safeParse(item))
  if (parsedItems.some((r) => !r.success)) return { error: "Itens inválidos" }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer", "foreman"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const validItems = parsedItems.map((r) => (r.success ? r.data : null)).filter(Boolean) as typeof items
  const totalAmount = validItems.reduce((sum, i) => sum + i.quantity * i.unit_cost, 0)

  // 1. Criar a compra
  const { data: purchase, error: purchaseError } = await ctx.supabase
    .from("material_purchases")
    .insert({
      ...parsedPurchase.data,
      supplier_id: parsedPurchase.data.supplier_id || null,
      schedule_stage_id: parsedPurchase.data.schedule_stage_id || null,
      total_amount: totalAmount,
      tenant_id: ctx.profile.tenant_id,
      created_by: ctx.userId,
    })
    .select("id")
    .single()

  if (purchaseError) return { error: purchaseError.message }

  // 2. Criar os itens
  const { error: itemsError } = await ctx.supabase.from("material_purchase_items").insert(
    validItems.map((item) => ({ ...item, purchase_id: purchase.id }))
  )

  if (itemsError) {
    // Bug #2 fix: rollback do cabeçalho de compra para evitar linha órfã
    await ctx.supabase.from("material_purchases").delete().eq("id", purchase.id)
    return { error: itemsError.message }
  }

  // 3. Auto-post no financeiro
  // Bug #7 fix: filtrar supplier por tenant_id (defesa em profundidade além do RLS)
  const { data: supplier } = parsedPurchase.data.supplier_id
    ? await ctx.supabase.from("suppliers").select("name").eq("id", parsedPurchase.data.supplier_id).eq("tenant_id", ctx.profile.tenant_id).single()
    : { data: null }

  // Bug #1 fix: verificar erro do insert no financeiro
  const { error: financialError } = await ctx.supabase.from("financial_entries").insert({
    project_id: parsedPurchase.data.project_id,
    tenant_id: ctx.profile.tenant_id,
    type: "expense",
    category: "Materiais",
    description: `Compra de materiais${supplier ? " — " + supplier.name : ""}`,
    amount: totalAmount,
    date: parsedPurchase.data.purchase_date,
    supplier_id: parsedPurchase.data.supplier_id || null,
    status: "pending",
    auto_generated: true,
    source_ref: purchase.id,
    created_by: ctx.userId,
  })

  if (financialError) {
    // Rollback completo: remove itens e cabeçalho já inseridos
    await ctx.supabase.from("material_purchase_items").delete().eq("purchase_id", purchase.id)
    await ctx.supabase.from("material_purchases").delete().eq("id", purchase.id)
    return { error: `Erro ao lançar despesa financeira: ${financialError.message}` }
  }

  revalidatePath(`/projects/${parsedPurchase.data.project_id}/materials`)
  return { success: true }
}

export async function createUsage(formData: FormData): Promise<ActionResult> {
  const parsed = usageSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const ctx = await getProfile()
  if (!ctx || !["admin", "engineer", "foreman"].includes(ctx.profile.role)) return { error: "Sem permissão" }

  const { error } = await ctx.supabase.from("material_usages").insert({
    ...parsed.data,
    schedule_stage_id: parsed.data.schedule_stage_id || null,
    tenant_id: ctx.profile.tenant_id,
    created_by: ctx.userId,
  })

  if (error) return { error: dbErrorMessage(error.message) }
  revalidatePath(`/projects/${parsed.data.project_id}/materials`)
  return { success: true }
}
