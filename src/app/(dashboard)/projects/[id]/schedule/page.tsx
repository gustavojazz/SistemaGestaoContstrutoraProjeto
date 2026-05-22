import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"

interface Props { params: Promise<{ id: string }> }

export default async function SchedulePage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: stages } = await supabase
    .from("schedule_stages")
    .select("*, profiles(name)")
    .eq("project_id", id)
    .eq("tenant_id", profile.tenant_id)
    .order("order_index")

  const today = new Date().toISOString().split("T")[0]

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Cronograma</h2>

      {stages?.length === 0 && (
        <Card><CardContent className="py-8 text-center text-muted-foreground">Nenhuma etapa cadastrada.</CardContent></Card>
      )}

      <div className="space-y-3">
        {stages?.map((stage) => {
          const isLate = stage.end_date_planned && stage.end_date_planned < today && stage.completion_pct < 100
          return (
            <Card key={stage.id} className={isLate ? "border-destructive/50" : ""}>
              <CardContent className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{stage.name}</span>
                      {isLate && <Badge variant="destructive" className="text-xs">Atrasada</Badge>}
                    </div>
                    <div className="flex gap-4 text-xs text-muted-foreground mt-1 flex-wrap">
                      {stage.start_date_planned && <span>Início: {formatDate(stage.start_date_planned)}</span>}
                      {stage.end_date_planned && <span>Término: {formatDate(stage.end_date_planned)}</span>}
                      {stage.profiles && <span>Responsável: {(stage.profiles as { name: string }).name}</span>}
                    </div>
                    {/* Barra de progresso */}
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${stage.completion_pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium w-10 text-right">{stage.completion_pct}%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
