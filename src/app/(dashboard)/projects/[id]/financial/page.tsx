import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { NewEntryDialog } from "@/components/projects/NewEntryDialog"
import { NewReceivableDialog } from "@/components/projects/NewReceivableDialog"
import { EntryStatusButton, ReceivableStatusButton } from "@/components/projects/EntryStatusButton"

interface Props { params: Promise<{ id: string }> }

const statusVariant: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  pending: "secondary",
  paid: "default",
  cancelled: "outline",
  received: "default",
  overdue: "destructive",
}

const statusLabels: Record<string, string> = {
  pending: "Pendente",
  paid: "Pago",
  cancelled: "Cancelado",
  received: "Recebido",
  overdue: "Vencido",
}

export default async function FinancialPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const [entriesResult, receivablesResult, suppliersResult] = await Promise.all([
    supabase
      .from("financial_entries")
      .select("*, suppliers(name)")
      .eq("project_id", id)
      .eq("tenant_id", profile.tenant_id)
      .order("date", { ascending: false }),
    supabase
      .from("receivables")
      .select("*")
      .eq("project_id", id)
      .eq("tenant_id", profile.tenant_id)
      .order("due_date"),
    supabase
      .from("suppliers")
      .select("id, name")
      .eq("tenant_id", profile.tenant_id)
      .order("name"),
  ])

  const entries = entriesResult.data ?? []
  const receivables = receivablesResult.data ?? []
  const suppliers = suppliersResult.data ?? []

  const expenses = entries.filter((e) => e.type === "expense")
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0)
  const totalReceived = receivables.filter((r) => r.status === "received").reduce((s, r) => s + r.amount, 0)
  const totalReceivable = receivables.filter((r) => r.status !== "cancelled").reduce((s, r) => s + r.amount, 0)

  const canEdit = ["admin", "engineer"].includes(profile.role)

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Despesas</CardTitle></CardHeader>
          <CardContent><p className="text-xl font-bold text-destructive">{formatCurrency(totalExpenses)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Total Recebido</CardTitle></CardHeader>
          <CardContent><p className="text-xl font-bold text-green-600">{formatCurrency(totalReceived)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">A Receber</CardTitle></CardHeader>
          <CardContent><p className="text-xl font-bold">{formatCurrency(totalReceivable - totalReceived)}</p></CardContent>
        </Card>
      </div>

      <Tabs defaultValue="expenses">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <TabsList>
            <TabsTrigger value="expenses">Despesas ({expenses.length})</TabsTrigger>
            <TabsTrigger value="receivables">Parcelas ({receivables.length})</TabsTrigger>
          </TabsList>
          {canEdit && (
            <div className="flex gap-2">
              <NewEntryDialog projectId={id} suppliers={suppliers} />
              <NewReceivableDialog projectId={id} />
            </div>
          )}
        </div>

        <TabsContent value="expenses" className="space-y-2 mt-4">
          {expenses.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Nenhuma despesa registrada.</p>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Data</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Descrição</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Categoria</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Valor</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {expenses.map((e) => (
                    <tr key={e.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">{formatDate(e.date)}</td>
                      <td className="px-4 py-3">
                        <div>{e.description}</div>
                        {e.auto_generated && <span className="text-xs text-muted-foreground">Auto-gerado</span>}
                      </td>
                      <td className="px-4 py-3">{e.category}</td>
                      <td className="px-4 py-3 text-right font-medium">{formatCurrency(e.amount)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Badge variant={statusVariant[e.status]}>{statusLabels[e.status]}</Badge>
                          {canEdit && (
                            <EntryStatusButton entryId={e.id} projectId={id} currentStatus={e.status} />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="receivables" className="space-y-2 mt-4">
          {receivables.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Nenhuma parcela cadastrada.</p>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Vencimento</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Descrição</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Valor</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {receivables.map((r) => (
                    <tr key={r.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">{formatDate(r.due_date)}</td>
                      <td className="px-4 py-3">{r.description}</td>
                      <td className="px-4 py-3 text-right font-medium">{formatCurrency(r.amount)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Badge variant={statusVariant[r.status]}>{statusLabels[r.status]}</Badge>
                          {canEdit && (
                            <ReceivableStatusButton receivableId={r.id} projectId={id} currentStatus={r.status} />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
