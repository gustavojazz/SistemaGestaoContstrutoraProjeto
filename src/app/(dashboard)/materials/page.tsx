import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"

export default async function MaterialsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: materials } = await supabase
    .from("materials")
    .select("*")
    .eq("tenant_id", profile.tenant_id)
    .order("name")

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Catálogo de Materiais</h1>
        {["admin", "engineer"].includes(profile.role) && (
          <Button asChild>
            <Link href="/materials/new"><Plus className="h-4 w-4 mr-2" /> Novo Material</Link>
          </Button>
        )}
      </div>
      <div className="rounded-md border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Nome</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Unidade</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Categoria</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Estoque Mínimo</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {materials?.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Nenhum material cadastrado.</td></tr>
            )}
            {materials?.map((m) => (
              <tr key={m.id} className="hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{m.name}</td>
                <td className="px-4 py-3">{m.unit}</td>
                <td className="px-4 py-3">{m.category ? <Badge variant="outline">{m.category}</Badge> : "—"}</td>
                <td className="px-4 py-3 text-right">{m.min_stock} {m.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
