import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText } from "lucide-react"

export default async function ReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const reports = [
    { title: "Orçamento Completo", description: "Exportar orçamento da obra em PDF", format: "PDF" },
    { title: "Fluxo de Caixa", description: "Entradas e saídas por período", format: "PDF / Excel" },
    { title: "DRE por Obra", description: "Demonstrativo de resultado por projeto", format: "PDF" },
    { title: "Folha de MO Mensal", description: "Custo de mão de obra por mês", format: "PDF / Excel" },
    { title: "Compras de Materiais", description: "Histórico de compras por período", format: "Excel" },
    { title: "Diário de Obra", description: "Exportar diário completo ou por período", format: "PDF" },
    { title: "Resumo Executivo", description: "Visão geral da obra para cliente", format: "PDF" },
  ]

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Relatórios e Exportações</h1>
      <p className="text-muted-foreground text-sm">Selecione uma obra nos módulos específicos para gerar relatórios.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reports.map((r) => (
          <Card key={r.title} className="opacity-70">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-4 w-4" /> {r.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{r.description}</p>
              <p className="text-xs text-muted-foreground mt-2">Formato: {r.format}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
