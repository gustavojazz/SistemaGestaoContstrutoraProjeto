import { createAdminClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Building2 } from "lucide-react"

interface Props { params: Promise<{ projectId: string }> }

const statusLabels: Record<string, string> = {
  pending: "Pendente",
  received: "Recebido",
  overdue: "Vencido",
  cancelled: "Cancelado",
}

export default async function ClientPortalPage({ params }: Props) {
  const { projectId } = await params

  // Buscar pelo portal_token usando service role (sem RLS)
  const admin = await createAdminClient()

  const { data: project } = await admin
    .from("projects")
    .select("id, name, address, status, start_date, end_date_planned, contract_value, portal_token_expires_at, clients(name), tenants(name)")
    .eq("portal_token", projectId)
    .single()

  if (!project) notFound()

  // Verificar expiração
  if (project.portal_token_expires_at && new Date(project.portal_token_expires_at) < new Date()) {
    notFound()
  }

  const [stagesResult, receivablesResult, photosResult, logsResult] = await Promise.all([
    admin.from("schedule_stages").select("name, completion_pct, start_date_planned, end_date_planned").eq("project_id", project.id).order("order_index"),
    admin.from("receivables").select("description, amount, due_date, received_at, status").eq("project_id", project.id).order("due_date").limit(100),
    admin.from("project_photos").select("storage_path, caption, taken_at").eq("project_id", project.id).order("taken_at", { ascending: false }).limit(12),
    admin.from("daily_logs").select("date, activities").eq("project_id", project.id).order("date", { ascending: false }).limit(5),
  ])

  const stages = stagesResult.data ?? []
  const receivables = receivablesResult.data ?? []
  const logs = logsResult.data ?? []
  const photos = (photosResult.data ?? []).map((photo) => ({
    ...photo,
    publicUrl: admin.storage.from("photos").getPublicUrl(photo.storage_path).data.publicUrl,
  }))

  const totalWeight = stages.length
  const percentFisico = totalWeight > 0 ? stages.reduce((s, st) => s + st.completion_pct, 0) / totalWeight : 0
  const totalReceived = receivables.filter((r) => r.status === "received").reduce((s, r) => s + r.amount, 0)
  const totalContrato = project.contract_value ?? 0

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-background border-b px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <Building2 className="h-6 w-6 text-primary" />
          <div>
            <h1 className="font-semibold">{project.name}</h1>
            <p className="text-sm text-muted-foreground">{(project.tenants as { name: string } | null)?.name}</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Conclusão Física</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-end gap-2">
                <p className="text-3xl font-bold">{percentFisico.toFixed(0)}%</p>
              </div>
              <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${percentFisico}%` }} />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Valor Contratado</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{totalContrato ? formatCurrency(totalContrato) : "—"}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Valor Recebido</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold text-green-600">{formatCurrency(totalReceived)}</p></CardContent>
          </Card>
        </div>

        {/* Etapas */}
        {stages.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Etapas da Obra</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {stages.map((stage, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium">{stage.name}</span>
                    <span className="text-muted-foreground">{stage.completion_pct}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${stage.completion_pct}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Parcelas */}
        {receivables.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Parcelas</CardTitle></CardHeader>
            <CardContent>
              <div className="divide-y">
                {receivables.map((r, i) => (
                  <div key={i} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{r.description}</p>
                      <p className="text-xs text-muted-foreground">
                        Vencimento: {formatDate(r.due_date)}
                        {r.received_at && ` · Recebido em: ${formatDate(r.received_at)}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-sm">{formatCurrency(r.amount)}</span>
                      <Badge variant={r.status === "received" ? "default" : r.status === "overdue" ? "destructive" : "secondary"}>
                        {statusLabels[r.status]}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Últimas entradas do diário */}
        {logs.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Atualizações Recentes</CardTitle></CardHeader>
            <CardContent className="divide-y">
              {logs.map((log) => (
                <div key={log.date} className="py-3">
                  <p className="text-xs text-muted-foreground">{formatDate(log.date)}</p>
                  <p className="text-sm mt-0.5">{log.activities ?? "—"}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Galeria */}
        {photos.length > 0 && (
          <Card>
            <CardHeader><CardTitle>Galeria de Fotos</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {photos.map((photo, i) => (
                  <div key={i} className="aspect-square rounded-md overflow-hidden bg-muted">
                    <img src={photo.publicUrl} alt={photo.caption ?? `Foto ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
