import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { ProjectTabs } from "@/components/layout/ProjectTabs"
import type { UserRole } from "@/types/app"

interface Props {
  children: React.ReactNode
  params: Promise<{ id: string }>
}

export default async function ProjectLayout({ children, params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: project } = await supabase
    .from("projects")
    .select("id, name, status")
    .eq("id", id)
    .eq("tenant_id", profile.tenant_id)
    .single()

  if (!project) notFound()

  return (
    <div className="space-y-0 -m-6">
      <div className="px-6 pt-6 pb-4 border-b bg-background">
        <h1 className="text-xl font-semibold">{project.name}</h1>
      </div>
      <ProjectTabs projectId={id} userRole={profile.role as UserRole} />
      <div className="p-6">{children}</div>
    </div>
  )
}
