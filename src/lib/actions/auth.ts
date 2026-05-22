"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { createClient, createAdminClient } from "@/lib/supabase/server"
import { loginSchema, registerSchema, inviteAcceptSchema, inviteCreateSchema } from "@/lib/validations/auth"
import type { ActionResult } from "@/types/app"

export async function login(formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })

  if (error) return { error: "E-mail ou senha incorretos" }

  revalidatePath("/", "layout")
  redirect("/")
}

export async function register(formData: FormData): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const admin = createAdminClient()

  // 1. Criar o tenant
  const { data: tenant, error: tenantError } = await admin
    .from("tenants")
    .insert({ name: parsed.data.companyName, cnpj: parsed.data.cnpj || null })
    .select("id")
    .single()

  if (tenantError) return { error: "Erro ao criar empresa. Tente novamente." }

  // 2. Criar o usuário via service role (não depende do trigger de metadata)
  const { data: newUser, error: signUpError } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
  })

  if (signUpError) {
    await admin.from("tenants").delete().eq("id", tenant.id)
    return { error: signUpError.message }
  }

  // 3. Criar o profile manualmente com role='admin'
  const { error: profileError } = await admin.from("profiles").insert({
    id: newUser.user.id,
    tenant_id: tenant.id,
    name: parsed.data.name,
    role: "admin",
  })

  if (profileError) {
    await admin.auth.admin.deleteUser(newUser.user.id)
    await admin.from("tenants").delete().eq("id", tenant.id)
    return { error: "Erro ao configurar perfil. Tente novamente." }
  }

  // 4. Auto-login
  const supabase = await createClient()
  const { error: loginError } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })

  if (loginError) redirect("/login")

  revalidatePath("/", "layout")
  redirect("/")
}

export async function logout(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}

export async function createInvite(formData: FormData): Promise<ActionResult> {
  const parsed = inviteCreateSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Não autorizado" }

  const { data: profile } = await supabase
    .from("profiles")
    .select("tenant_id, role")
    .eq("id", user.id)
    .single()

  if (!profile || profile.role !== "admin") return { error: "Apenas administradores podem convidar usuários" }

  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 7) // Convite válido por 7 dias

  const { data: invite, error } = await supabase
    .from("invite_tokens")
    .insert({
      tenant_id: profile.tenant_id,
      email: parsed.data.email,
      role: parsed.data.role,
      expires_at: expiresAt.toISOString(),
    })
    .select("id")
    .single()

  if (error) return { error: error.message }

  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${invite.id}`
  return { success: true, data: { inviteUrl } }
}

export async function acceptInvite(formData: FormData): Promise<ActionResult> {
  const parsed = inviteAcceptSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }

  const admin = await createAdminClient()

  // 1. Validar o token
  const { data: invite, error: inviteError } = await admin
    .from("invite_tokens")
    .select("*")
    .eq("id", parsed.data.token)
    .is("used_at", null)
    .gt("expires_at", new Date().toISOString())
    .single()

  if (inviteError || !invite) return { error: "Token de convite inválido ou expirado" }

  // 2. Criar o usuário via admin (sem trigger de tenant pois tenant_id está no convite)
  const { data: newUser, error: signUpError } = await admin.auth.admin.createUser({
    email: invite.email,
    password: parsed.data.password,
    email_confirm: true,
  })

  if (signUpError) return { error: signUpError.message }

  // 3. Criar o profile manualmente (sem tenant_id no metadata para não disparar o trigger)
  const { error: profileError } = await admin.from("profiles").insert({
    id: newUser.user.id,
    tenant_id: invite.tenant_id,
    name: parsed.data.name,
    role: invite.role,
  })

  if (profileError) {
    await admin.auth.admin.deleteUser(newUser.user.id)
    return { error: profileError.message }
  }

  // 4. Marcar o convite como usado
  await admin.from("invite_tokens").update({ used_at: new Date().toISOString() }).eq("id", invite.id)

  // 5. Fazer login automático
  const supabase = await createClient()
  const { error: loginError } = await supabase.auth.signInWithPassword({
    email: invite.email,
    password: parsed.data.password,
  })

  if (loginError) redirect("/login")

  redirect("/")
}
