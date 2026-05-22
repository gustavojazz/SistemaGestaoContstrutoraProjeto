import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Plus } from "lucide-react"

const statusLabels: Record<string, string> = {
  budget: "Orçamento",
  in_progress: "Em andamento",
  completed: "Concluída",
  archived: "Arquivada",
}

export default async function ProjectsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: projects } = await supabase
    .from("projects")
    .select("id, name, status, type, start_date, end_date_planned, total_budget, contract_value, clients(name)")
    .eq("tenant_id", profile.tenant_id)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Obras</h1>
        {["admin", "engineer"].includes(profile.role) && (
          <Button asChild>
            <Link href="/projects/new">
              <Plus className="h-4 w-4 mr-2" /> Nova Obra
            </Link>
          </Button>
        )}
      </div>

      <div className="grid gap-4">
        {projects?.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Nenhuma obra cadastrada.
            </CardContent>
          </Card>
        )}
        {projects?.map((project) => (
          <Link key={project.id} href={`/projects/${project.id}`}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-semibold truncate">{project.name}</h2>
                      <Badge variant="secondary">{statusLabels[project.status]}</Badge>
                    </div>
                    {Array.isArray(project.clients) ? null : project.clients && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Cliente: {(project.clients as { name: string }).name}
                      </p>
                    )}
                    <div className="flex gap-4 mt-2 text-xs text-muted-foreground flex-wrap">
                      {project.start_date && <span>Início: {formatDate(project.start_date)}</span>}
                      {project.end_date_planned && <span>Término previsto: {formatDate(project.end_date_planned)}</span>}
                      {project.total_budget && <span>Orçamento: {formatCurrency(project.total_budget)}</span>}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
