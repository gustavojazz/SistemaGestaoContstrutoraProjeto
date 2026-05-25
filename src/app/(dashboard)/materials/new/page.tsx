import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { MaterialForm } from "@/components/materials/MaterialForm"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default async function NewMaterialPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (!profile || !["admin", "engineer"].includes(profile.role)) redirect("/materials")

  return (
    <div className="max-w-lg space-y-4">
      <div className="flex items-center gap-4">
        <Button variant="ghost" asChild className="p-0 h-auto">
          <Link href="/materials">← Voltar</Link>
        </Button>
        <h1 className="text-2xl font-semibold">Novo Material</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados do Material</CardTitle>
        </CardHeader>
        <CardContent>
          <MaterialForm />
        </CardContent>
      </Card>
    </div>
  )
}
