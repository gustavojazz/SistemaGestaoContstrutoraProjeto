import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, User } from "lucide-react"

export default async function ClientsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: clients } = await supabase
    .from("clients")
    .select("id, name, email, phone, document")
    .eq("tenant_id", profile.tenant_id)
    .order("name")

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Clientes</h1>
        {["admin", "engineer"].includes(profile.role) && (
          <Button asChild>
            <Link href="/clients/new"><Plus className="h-4 w-4 mr-2" /> Novo Cliente</Link>
          </Button>
        )}
      </div>

      {clients?.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">Nenhum cliente cadastrado.</CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {clients?.map((client) => (
            <Link key={client.id} href={`/clients/${client.id}`}>
              <Card className="hover:shadow-sm transition-shadow hover:border-foreground/20 cursor-pointer">
                <CardContent className="py-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{client.name}</p>
                    <div className="flex gap-4 text-sm text-muted-foreground flex-wrap">
                      {client.email && <span>{client.email}</span>}
                      {client.phone && <span>{client.phone}</span>}
                      {client.document && <span>{client.document}</span>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
