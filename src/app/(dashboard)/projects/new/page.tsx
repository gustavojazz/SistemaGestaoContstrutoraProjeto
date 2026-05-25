import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ProjectForm } from "@/components/projects/ProjectForm"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ client_id?: string }>
}) {
  const { client_id } = await searchParams

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile || !["admin", "engineer"].includes(profile.role)) redirect("/projects")

  const { data: clients } = await supabase
    .from("clients")
    .select("id, name")
    .eq("tenant_id", profile.tenant_id)
    .order("name")

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center gap-4">
        <Button variant="ghost" asChild className="p-0 h-auto">
          <Link href="/projects">← Voltar</Link>
        </Button>
        <h1 className="text-2xl font-semibold">Nova Obra</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados da Obra</CardTitle>
        </CardHeader>
        <CardContent>
          <ProjectForm clients={clients ?? []} defaultClientId={client_id} />
        </CardContent>
      </Card>
    </div>
  )
}
