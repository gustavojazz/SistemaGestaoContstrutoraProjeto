import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { EmployeeForm } from "@/components/employees/EmployeeForm"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default async function NewEmployeePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (!profile || !["admin", "engineer"].includes(profile.role)) redirect("/employees")

  return (
    <div className="max-w-lg space-y-4">
      <div className="flex items-center gap-4">
        <Button variant="ghost" asChild className="p-0 h-auto">
          <Link href="/employees">← Voltar</Link>
        </Button>
        <h1 className="text-2xl font-semibold">Novo Funcionário</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados do Funcionário</CardTitle>
        </CardHeader>
        <CardContent>
          <EmployeeForm />
        </CardContent>
      </Card>
    </div>
  )
}
