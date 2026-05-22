import { login } from "@/lib/actions/auth"
import { SubmitButton } from "@/components/shared/SubmitButton"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default function LoginPage() {
  async function handleSubmit(formData: FormData) {
    "use server"
    await login(formData)
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Entrar</CardTitle>
          <CardDescription>Acesse o sistema de gestão da sua construtora</CardDescription>
        </CardHeader>
        <form action={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" placeholder="voce@empresa.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" name="password" type="password" required />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <SubmitButton className="w-full" loadingText="Entrando...">Entrar</SubmitButton>
            <p className="text-sm text-muted-foreground text-center">
              Não tem conta?{" "}
              <Link href="/register" className="underline underline-offset-4">
                Cadastre sua empresa
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
