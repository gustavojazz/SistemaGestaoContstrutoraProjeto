import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate } from "@/lib/utils"
import { AlertTriangle } from "lucide-react"

interface Props {
  params: Promise<{ id: string }>
}

export default async function ProjectDashboardPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: project } = await supabase
    .from("projects")
    .select("*, clients(name)")
    .eq("id", id)
    .eq("tenant_id", profile.tenant_id)
    .single()

  if (!project) notFound()

  const today = new Date().toISOString().split("T")[0]
  const sevenDaysLater = new Date()
  sevenDaysLater.setDate(sevenDaysLater.getDate() + 7)
  const in7Days = sevenDaysLater.toISOString().split("T")[0]

  const [stagesResult, entriesResult, receivablesResult, logsResult] = await Promise.all([
    supabase.from("schedule_stages").select("completion_pct, weight:budget_phases(weight)").eq("project_id", id),
    supabase.from("financial_entries").select("amount, type").eq("project_id", id).eq("status", "paid"),
    supabase.from("receivables").select("amount, due_date, description, status").eq("project_id", id).lte("due_date", in7Days).neq("status", "received"),
    supabase.from("daily_logs").select("date, activities").eq("project_id", id).order("date", { ascending: false }).limit(5),
  ])

  const stages = stagesResult.data ?? []
  const entries = entriesResult.data ?? []
  const receivables = receivablesResult.data ?? []
  const logs = logsResult.data ?? []

  // % físico = média ponderada das etapas
  const totalWeight = stages.reduce((s, st) => {
    const w = (st.weight as unknown as { weight: number } | null)?.weight ?? 1
    return s + w
  }, 0)
  const percentFisico = totalWeight > 0
    ? stages.reduce((s, st) => {
        const w = (st.weight as unknown as { weight: number } | null)?.weight ?? 1
        return s + st.completion_pct * w
      }, 0) / totalWeight
    : 0

  // % financeiro = despesas pagas / orçamento
  const totalPaid = entries.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0)
  const percentFinanceiro = project.total_budget ? (totalPaid / project.total_budget) * 100 : 0

  const lateReceivables = receivables.filter((r) => r.due_date < today && r.status !== "cancelled")
  const upcomingReceivables = receivables.filter((r) => r.due_date >= today)

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">% Físico</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{percentFisico.toFixed(1)}%</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">% Financeiro Gasto</CardTitle></CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${percentFinanceiro >= 100 ? "text-destructive" : percentFinanceiro >= 80 ? "text-yellow-600" : ""}`}>
              {percentFinanceiro.toFixed(1)}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Orçamento Total</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{project.total_budget ? formatCurrency(project.total_budget) : "—"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Despesas Pagas</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{formatCurrency(totalPaid)}</p></CardContent>
        </Card>
      </div>

      {/* Alertas de vencimentos */}
      {lateReceivables.length > 0 && (
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-sm text-destructive flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> Parcelas Vencidas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {lateReceivables.map((r, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span>{r.description}</span>
                <span className="text-destructive">{formatCurrency(r.amount)} — {formatDate(r.due_date)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {upcomingReceivables.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm text-muted-foreground">Próximos Vencimentos (7 dias)</CardTitle></CardHeader>
          <CardContent className="space-y-1">
            {upcomingReceivables.map((r, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span>{r.description}</span>
                <span>{formatCurrency(r.amount)} — {formatDate(r.due_date)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Últimas entradas do diário */}
      {logs.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm text-muted-foreground">Últimas Entradas do Diário</CardTitle></CardHeader>
          <CardContent>
            <div className="divide-y">
              {logs.map((log) => (
                <div key={log.date} className="py-2">
                  <p className="text-xs text-muted-foreground">{formatDate(log.date)}</p>
                  <p className="text-sm mt-0.5 line-clamp-2">{log.activities ?? "Sem atividades registradas"}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
