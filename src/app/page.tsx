import { redirect } from "next/navigation"

// O dashboard está em /dashboard — este arquivo existe apenas para satisfazer o Next.js.
// Usuários autenticados são redirecionados pelo middleware para /dashboard.
// Usuários não autenticados são redirecionados pelo middleware para /login.
export default function RootPage() {
  redirect("/dashboard")
}
