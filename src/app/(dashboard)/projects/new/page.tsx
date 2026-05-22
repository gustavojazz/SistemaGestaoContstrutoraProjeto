import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { createProject } from "@/lib/actions/projects"
import { Button } from "@/components/ui/button"
import { SubmitButton } from "@/components/shared/SubmitButton"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import Link from "next/link"

export default async function NewProjectPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile || !["admin", "engineer"].includes(profile.role)) redirect("/projects")

  const { data: clients } = await supabase
    .from("clients")
    .select("id, name")
    .eq("tenant_id", profile.tenant_id)
    .order("name")

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center gap-4">
        <Button variant="ghost" asChild className="p-0 h-auto">
          <Link href="/projects">← Voltar</Link>
        </Button>
        <h1 className="text-2xl font-semibold">Nova Obra</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados da Obra</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={async (fd: FormData) => { "use server"; await createProject(fd) }} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome da Obra *</Label>
              <Input id="name" name="name" placeholder="Ex: Residência Silva" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Endereço</Label>
              <Input id="address" name="address" placeholder="Rua, número, bairro, cidade" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tipo de Obra</Label>
                <Select name="type">
                  <SelectTrigger>
                    <SelectValue placeholder="Selecionar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="residential">Residencial</SelectItem>
                    <SelectItem value="commercial">Comercial</SelectItem>
                    <SelectItem value="renovation">Reforma</SelectItem>
                    <SelectItem value="other">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Cliente</Label>
                <Select name="client_id">
                  <SelectTrigger>
                    <SelectValue placeholder="Selecionar cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients?.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Data de Início</Label>
                <Input id="start_date" name="start_date" type="date" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date_planned">Término Previsto</Label>
                <Input id="end_date_planned" name="end_date_planned" type="date" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="total_budget">Orçamento Total (R$)</Label>
                <Input id="total_budget" name="total_budget" type="number" step="0.01" min="0" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contract_value">Valor do Contrato (R$)</Label>
                <Input id="contract_value" name="contract_value" type="number" step="0.01" min="0" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea id="description" name="description" rows={3} />
            </div>

            <div className="flex gap-3 pt-2">
              <SubmitButton loadingText="Criando obra...">Criar Obra</SubmitButton>
              <Button type="button" variant="outline" asChild>
                <Link href="/projects">Cancelar</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
