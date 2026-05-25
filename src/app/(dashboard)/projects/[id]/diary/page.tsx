import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"
import { NewDiaryLogDialog } from "@/components/projects/NewDiaryLogDialog"

interface Props { params: Promise<{ id: string }> }

const weatherLabels: Record<string, string> = {
  sunny: "Ensolarado",
  cloudy: "Nublado",
  rainy: "Chuvoso",
  stopped: "Paralisado",
}

export default async function DiaryPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: logs } = await supabase
    .from("daily_logs")
    .select("*, profiles(name)")
    .eq("project_id", id)
    .eq("tenant_id", profile.tenant_id)
    .order("date", { ascending: false })

  const canEdit = ["admin", "engineer", "foreman"].includes(profile.role)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Diário de Obra</h2>
        {canEdit && <NewDiaryLogDialog projectId={id} />}
      </div>

      {logs?.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Nenhuma entrada no diário.{canEdit && ' Use "Novo Registro" para começar.'}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {logs?.map((log) => (
            <Card key={log.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <CardTitle className="text-base">{formatDate(log.date)}</CardTitle>
                  <div className="flex items-center gap-2">
                    {log.weather && <Badge variant="outline">{weatherLabels[log.weather]}</Badge>}
                    <span className="text-xs text-muted-foreground">
                      por {(log.profiles as { name: string } | null)?.name}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {log.activities && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Atividades</p>
                    <p className="text-sm whitespace-pre-wrap">{log.activities}</p>
                  </div>
                )}
                {log.issues && (
                  <div>
                    <p className="text-xs font-medium text-destructive uppercase tracking-wide mb-1">Problemas</p>
                    <p className="text-sm text-destructive/80 whitespace-pre-wrap">{log.issues}</p>
                  </div>
                )}
                {log.notes && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Observações</p>
                    <p className="text-sm whitespace-pre-wrap">{log.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
