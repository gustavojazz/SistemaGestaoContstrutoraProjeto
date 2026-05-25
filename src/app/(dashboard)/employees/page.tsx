import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/utils"
import { Plus } from "lucide-react"
import Link from "next/link"

const typeLabels: Record<string, string> = { clt: "CLT", autonomous: "Autônomo", contractor: "Empreiteiro" }

export default async function EmployeesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: employees } = await supabase
    .from("employees")
    .select("*")
    .eq("tenant_id", profile.tenant_id)
    .order("name")

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Equipe</h1>
        {["admin", "engineer"].includes(profile.role) && (
          <Button asChild>
            <Link href="/employees/new"><Plus className="h-4 w-4 mr-2" /> Novo Funcionário</Link>
          </Button>
        )}
      </div>
      <div className="grid gap-3">
        {employees?.map((emp) => (
          <Card key={emp.id}>
            <CardContent className="py-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">{emp.name}</p>
                  <div className="flex gap-3 text-sm text-muted-foreground mt-0.5">
                    {emp.role && <span>{emp.role}</span>}
                    {emp.employment_type && <Badge variant="outline">{typeLabels[emp.employment_type]}</Badge>}
                  </div>
                </div>
                <div className="text-sm text-right">
                  {emp.daily_rate && <p>Diária: {formatCurrency(emp.daily_rate)}</p>}
                  {emp.hourly_rate && <p>Hora: {formatCurrency(emp.hourly_rate)}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {employees?.length === 0 && (
          <Card><CardContent className="py-8 text-center text-muted-foreground">Nenhum funcionário cadastrado.</CardContent></Card>
        )}
      </div>
    </div>
  )
}
