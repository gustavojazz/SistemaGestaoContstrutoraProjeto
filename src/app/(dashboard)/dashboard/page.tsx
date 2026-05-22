import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate } from "@/lib/utils"
import Link from "next/link"
import { AlertTriangle, Building2, TrendingDown, TrendingUp } from "lucide-react"

const statusLabels: Record<string, string> = {
  budget: "Orçamento",
  in_progress: "Em andamento",
  completed: "Concluída",
  archived: "Arquivada",
}
const statusVariants: Record<string, "default" | "secondary" | "success" | "outline"> = {
  budget: "secondary",
  in_progress: "default",
  completed: "success",
  archived: "outline",
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("tenant_id, role")
    .eq("id", user.id)
    .single()

  if (!profile) redirect("/login")

  const today = new Date().toISOString().split("T")[0]
  const thirtyDaysLater = new Date()
  thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30)
  const in30Days = thirtyDaysLater.toISOString().split("T")[0]

  const [projectsResult, receivablesResult, expensesResult, overdueReceivablesResult] =
    await Promise.all([
      supabase
        .from("projects")
        .select("id, name, status, end_date_planned")
        .eq("tenant_id", profile.tenant_id)
        .in("status", ["budget", "in_progress"])
        .order("created_at", { ascending: false }),

      supabase
        .from("receivables")
        .select("amount")
        .eq("tenant_id", profile.tenant_id)
        .eq("status", "pending")
        .lte("due_date", in30Days),

      supabase
        .from("financial_entries")
        .select("amount")
        .eq("tenant_id", profile.tenant_id)
        .eq("status", "pending")
        .eq("type", "expense")
        .lte("due_date", in30Days),

      supabase
        .from("receivables")
        .select("id, description, amount, due_date")
        .eq("tenant_id", profile.tenant_id)
        .eq("status", "overdue")
        .limit(5),
    ])

  const projects = projectsResult.data ?? []
  const totalReceivable = (receivablesResult.data ?? []).reduce((s, r) => s + r.amount, 0)
  const totalPayable = (expensesResult.data ?? []).reduce((s, r) => s + r.amount, 0)
  const overdueReceivables = overdueReceivablesResult.data ?? []

  const overdueProjects = projects.filter(
    (p) => p.end_date_planned && p.end_date_planned < today && p.status === "in_progress"
  )

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Obras Ativas</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{projects.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Obras Atrasadas</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-destructive">{overdueProjects.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">A Receber (30 dias)</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(totalReceivable)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">A Pagar (30 dias)</CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(totalPayable)}</p>
          </CardContent>
        </Card>
      </div>

      {overdueReceivables.length > 0 && (
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" /> Parcelas Vencidas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {overdueReceivables.map((r) => (
                <div key={r.id} className="flex justify-between text-sm">
                  <span>{r.description}</span>
                  <span className="text-destructive font-medium">
                    {formatCurrency(r.amount)} — venceu em {formatDate(r.due_date)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Obras Ativas</CardTitle>
        </CardHeader>
        <CardContent>
          {projects.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Nenhuma obra ativa.{" "}
              <Link href="/projects/new" className="underline">
                Criar primeira obra
              </Link>
            </p>
          ) : (
            <div className="divide-y">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="flex items-center justify-between py-3 hover:bg-muted/30 px-2 rounded-sm transition-colors"
                >
                  <div>
                    <p className="font-medium text-sm">{project.name}</p>
                    {project.end_date_planned && (
                      <p className="text-xs text-muted-foreground">
                        Prev. término: {formatDate(project.end_date_planned)}
                      </p>
                    )}
                  </div>
                  <Badge variant={statusVariants[project.status] as "default" | "secondary" | "outline"}>
                    {statusLabels[project.status]}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
