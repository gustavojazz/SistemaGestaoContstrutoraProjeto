import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"

const typeLabels: Record<string, string> = { material: "Material", service: "Serviço", both: "Material e Serviço" }

export default async function SuppliersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: suppliers } = await supabase
    .from("suppliers")
    .select("*")
    .eq("tenant_id", profile.tenant_id)
    .order("name")

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Fornecedores</h1>
        {["admin", "engineer"].includes(profile.role) && (
          <Button asChild>
            <Link href="/suppliers/new"><Plus className="h-4 w-4 mr-2" /> Novo Fornecedor</Link>
          </Button>
        )}
      </div>
      <div className="grid gap-3">
        {suppliers?.length === 0 && (
          <Card><CardContent className="py-8 text-center text-muted-foreground">Nenhum fornecedor cadastrado.</CardContent></Card>
        )}
        {suppliers?.map((s) => (
          <Card key={s.id}>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{s.name}</p>
                  <div className="flex gap-3 text-sm text-muted-foreground mt-0.5">
                    {s.email && <span>{s.email}</span>}
                    {s.phone && <span>{s.phone}</span>}
                  </div>
                </div>
                {s.type && <Badge variant="secondary">{typeLabels[s.type]}</Badge>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
