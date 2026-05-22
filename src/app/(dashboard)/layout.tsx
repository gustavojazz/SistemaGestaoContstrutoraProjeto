import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/layout/Sidebar"
import { Header } from "@/components/layout/Header"
import type { UserRole } from "@/types/app"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, role, tenant_id")
    .eq("id", user.id)
    .single()

  if (!profile) redirect("/login")

  const { data: tenant } = await supabase
    .from("tenants")
    .select("name")
    .eq("id", profile.tenant_id)
    .single()

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar userRole={profile.role as UserRole} tenantName={tenant?.name ?? "Construtora"} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header userName={profile.name} userRole={profile.role} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  )
}
