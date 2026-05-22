import { acceptInvite } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { createAdminClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"

interface Props {
  params: Promise<{ token: string }>
}

export default async function InvitePage({ params }: Props) {
  const { token } = await params
  const admin = await createAdminClient()

  const { data: invite } = await admin
    .from("invite_tokens")
    .select("email, role, expires_at")
    .eq("id", token)
    .is("used_at", null)
    .gt("expires_at", new Date().toISOString())
    .single()

  if (!invite) notFound()

  const roleLabels: Record<string, string> = {
    admin: "Administrador",
    engineer: "Engenheiro/Arquiteto",
    foreman: "Mestre de Obra",
    client: "Cliente",
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Aceitar Convite</CardTitle>
          <CardDescription>
            Você foi convidado como <strong>{roleLabels[invite.role]}</strong>.<br />
            Configure sua senha para acessar o sistema.
          </CardDescription>
        </CardHeader>
        <form action={async (fd: FormData) => { "use server"; await acceptInvite(fd) }}>
          <input type="hidden" name="token" value={token} />
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>E-mail</Label>
              <Input value={invite.email} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Seu Nome</Label>
              <Input id="name" name="name" placeholder="Nome completo" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" name="password" type="password" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Senha</Label>
              <Input id="confirmPassword" name="confirmPassword" type="password" required />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full">Criar Conta e Entrar</Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
