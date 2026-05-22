import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { createInvite } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("tenant_id, name, role")
    .eq("id", user.id)
    .single()

  if (!profile) redirect("/login")

  const { data: users } = await supabase
    .from("profiles")
    .select("id, name, role, created_at")
    .eq("tenant_id", profile.tenant_id)
    .order("created_at")

  const { data: tenant } = await supabase
    .from("tenants")
    .select("name, cnpj")
    .eq("id", profile.tenant_id)
    .single()

  const roleLabels: Record<string, string> = {
    admin: "Administrador",
    engineer: "Engenheiro",
    foreman: "Mestre de Obra",
    client: "Cliente",
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Configurações</h1>

      <Card>
        <CardHeader><CardTitle className="text-base">Dados da Empresa</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <div><Label className="text-xs text-muted-foreground">Nome</Label><p className="font-medium">{tenant?.name}</p></div>
          {tenant?.cnpj && <div><Label className="text-xs text-muted-foreground">CNPJ</Label><p>{tenant.cnpj}</p></div>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Usuários ({users?.length ?? 0})</CardTitle></CardHeader>
        <CardContent>
          <div className="divide-y mb-6">
            {users?.map((u) => (
              <div key={u.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{u.name}</p>
                </div>
                <span className="text-xs text-muted-foreground">{roleLabels[u.role]}</span>
              </div>
            ))}
          </div>

          {profile.role === "admin" && (
            <div>
              <h3 className="font-medium text-sm mb-3">Convidar Usuário</h3>
              <form action={async (fd: FormData) => { "use server"; await createInvite(fd) }} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail</Label>
                    <Input id="email" name="email" type="email" required />
                  </div>
                  <div className="space-y-2">
                    <Label>Perfil</Label>
                    <Select name="role" defaultValue="engineer">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrador</SelectItem>
                        <SelectItem value="engineer">Engenheiro</SelectItem>
                        <SelectItem value="foreman">Mestre de Obra</SelectItem>
                        <SelectItem value="client">Cliente</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button type="submit">Enviar Convite</Button>
              </form>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
