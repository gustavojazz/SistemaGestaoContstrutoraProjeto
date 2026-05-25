import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils"
import { NewPhaseDialog } from "@/components/projects/NewPhaseDialog"
import { NewItemDialog } from "@/components/projects/NewItemDialog"

interface Props { params: Promise<{ id: string }> }

export default async function BudgetPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: phases } = await supabase
    .from("budget_phases")
    .select("*, budget_items(*)")
    .eq("project_id", id)
    .eq("tenant_id", profile.tenant_id)
    .order("order_index")

  const { data: entries } = await supabase
    .from("financial_entries")
    .select("amount, schedule_stage_id")
    .eq("project_id", id)
    .eq("tenant_id", profile.tenant_id)
    .eq("type", "expense")

  const totalRealizado = (entries ?? []).reduce((s, e) => s + e.amount, 0)
  const totalOrcado = (phases ?? []).reduce((s, p) => {
    const items = (p.budget_items as { total_cost: number }[]) ?? []
    return s + items.reduce((si, i) => si + i.total_cost, 0)
  }, 0)

  const canEdit = ["admin", "engineer"].includes(profile.role)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="text-lg font-semibold">Orçamento</h2>
        <div className="flex items-center gap-4 text-sm flex-wrap">
          <span>Orçado: <strong>{formatCurrency(totalOrcado)}</strong></span>
          <span className={totalRealizado > totalOrcado ? "text-destructive" : ""}>
            Realizado: <strong>{formatCurrency(totalRealizado)}</strong>
          </span>
          {canEdit && <NewPhaseDialog projectId={id} />}
        </div>
      </div>

      {phases?.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Nenhuma fase cadastrada.{canEdit && " Use o botão Nova Fase para começar."}
          </CardContent>
        </Card>
      )}

      {phases?.map((phase) => {
        const items = (phase.budget_items as { id: string; description: string; unit: string; quantity: number; unit_cost: number; total_cost: number }[]) ?? []
        const phaseTotal = items.reduce((s, i) => s + i.total_cost, 0)
        // Bug #4 fix: comparar gasto proporcional estimado da fase vs. orçamento da fase
        // Como não há vínculo direto de lançamentos por fase, estimamos pelo peso proporcional
        const phaseRealizadoEst = totalOrcado > 0 ? (phaseTotal / totalOrcado) * totalRealizado : 0
        const pctGasto = phaseTotal > 0 ? (phaseRealizadoEst / phaseTotal) * 100 : 0

        return (
          <Card key={phase.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{phase.name}</CardTitle>
                <div className="flex items-center gap-2">
                  {pctGasto >= 100 && <Badge variant="destructive">Estourado</Badge>}
                  {pctGasto >= 80 && pctGasto < 100 && <Badge variant="warning">80% atingido</Badge>}
                  <span className="text-sm font-medium">{formatCurrency(phaseTotal)}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum item.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-muted-foreground">
                        <th className="py-2 text-left font-medium">Descrição</th>
                        <th className="py-2 text-right font-medium">Un.</th>
                        <th className="py-2 text-right font-medium">Qtd</th>
                        <th className="py-2 text-right font-medium">Custo Unit.</th>
                        <th className="py-2 text-right font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-2">{item.description}</td>
                          <td className="py-2 text-right">{item.unit}</td>
                          <td className="py-2 text-right">{item.quantity}</td>
                          <td className="py-2 text-right">{formatCurrency(item.unit_cost)}</td>
                          <td className="py-2 text-right font-medium">{formatCurrency(item.total_cost)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {canEdit && (
                <div className="pt-3 mt-3 border-t">
                  <NewItemDialog phaseId={phase.id} projectId={id} />
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
