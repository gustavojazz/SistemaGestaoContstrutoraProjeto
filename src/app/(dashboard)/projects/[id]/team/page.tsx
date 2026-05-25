import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency, formatDate } from "@/lib/utils"
import { NewTimeEntryDialog } from "@/components/projects/NewTimeEntryDialog"

interface Props { params: Promise<{ id: string }> }

export default async function TeamPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const [timeEntriesResult, employeesResult] = await Promise.all([
    supabase
      .from("time_entries")
      .select("*, employees(name, role)")
      .eq("project_id", id)
      .eq("tenant_id", profile.tenant_id)
      .order("date", { ascending: false }),
    supabase
      .from("employees")
      .select("id, name, role")
      .eq("tenant_id", profile.tenant_id)
      .order("name"),
  ])

  const timeEntries = timeEntriesResult.data ?? []
  const employees = employeesResult.data ?? []
  const totalCost = timeEntries.reduce((s, t) => s + (t.cost ?? 0), 0)

  const canEdit = ["admin", "engineer", "foreman"].includes(profile.role)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold">Equipe e Mão de Obra</h2>
          <span className="text-sm text-muted-foreground">
            Total custo: <strong>{formatCurrency(totalCost)}</strong>
          </span>
        </div>
        {canEdit && <NewTimeEntryDialog projectId={id} employees={employees} />}
      </div>

      {timeEntries.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Nenhum apontamento registrado.
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-md border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Data</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Funcionário</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Horas</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Custo</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Obs.</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {timeEntries.map((t) => (
                <tr key={t.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">{formatDate(t.date)}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{(t.employees as { name: string } | null)?.name ?? "—"}</div>
                    <div className="text-xs text-muted-foreground">{(t.employees as { role: string | null } | null)?.role ?? ""}</div>
                  </td>
                  <td className="px-4 py-3">{t.full_day ? "Diária" : `${t.hours}h`}</td>
                  <td className="px-4 py-3 text-right">{t.cost ? formatCurrency(t.cost) : "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{t.notes ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
