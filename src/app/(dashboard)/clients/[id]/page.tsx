import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils"
import Link from "next/link"
import { Building2, Mail, Phone, FileText, MapPin, Calendar } from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

const statusLabels: Record<string, string> = {
  budget: "Orçamento",
  in_progress: "Em andamento",
  completed: "Concluída",
  archived: "Arquivada",
}

const statusVariants: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  budget: "secondary",
  in_progress: "default",
  completed: "outline",
  archived: "destructive",
}

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile) redirect("/login")
  if (!["admin", "engineer"].includes(profile.role)) redirect("/clients")

  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .eq("tenant_id", profile.tenant_id)
    .single()

  if (!client) notFound()

  const { data: projects } = await supabase
    .from("projects")
    .select("id, name, status, start_date, end_date_planned, contract_value, address")
    .eq("client_id", id)
    .eq("tenant_id", profile.tenant_id)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" asChild className="p-0 h-auto">
            <Link href="/clients">← Voltar</Link>
          </Button>
          <h1 className="text-2xl font-semibold">{client.name}</h1>
        </div>
        {["admin", "engineer"].includes(profile.role) && (
          <Button asChild variant="outline" size="sm">
            <Link href={`/clients/${id}/edit`}>Editar</Link>
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="h-4 w-4" /> Dados do Cliente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {client.document && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <FileText className="h-4 w-4 flex-shrink-0" />
                <span>{client.document}</span>
              </div>
            )}
            {client.email && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <a href={`mailto:${client.email}`} className="hover:underline">{client.email}</a>
              </div>
            )}
            {client.phone && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <a href={`tel:${client.phone}`} className="hover:underline">{client.phone}</a>
              </div>
            )}
            {client.address && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4 flex-shrink-0" />
                <span>{client.address}</span>
              </div>
            )}
            {!client.document && !client.email && !client.phone && !client.address && (
              <p className="text-muted-foreground">Nenhum dado adicional cadastrado.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Resumo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total de obras</span>
              <span className="font-medium">{projects?.length ?? 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Em andamento</span>
              <span className="font-medium">{projects?.filter((p) => p.status === "in_progress").length ?? 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Valor total contratado</span>
              <span className="font-medium">
                {formatCurrency(projects?.reduce((sum, p) => sum + (p.contract_value ?? 0), 0) ?? 0)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Obras</h2>
          {["admin", "engineer"].includes(profile.role) && (
            <Button asChild size="sm">
              <Link href={`/projects/new?client_id=${id}`}>+ Nova Obra</Link>
            </Button>
          )}
        </div>

        {projects?.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Nenhuma obra vinculada a este cliente.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {projects?.map((project) => (
              <Card key={project.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          href={`/projects/${project.id}`}
                          className="font-medium hover:underline"
                        >
                          {project.name}
                        </Link>
                        <Badge variant={statusVariants[project.status]}>
                          {statusLabels[project.status]}
                        </Badge>
                      </div>
                      {project.address && (
                        <p className="text-sm text-muted-foreground mt-0.5 flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {project.address}
                        </p>
                      )}
                      {(project.start_date || project.end_date_planned) && (
                        <p className="text-sm text-muted-foreground mt-0.5 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {project.start_date
                            ? format(new Date(project.start_date + "T00:00:00"), "dd/MM/yyyy", { locale: ptBR })
                            : "—"}
                          {" → "}
                          {project.end_date_planned
                            ? format(new Date(project.end_date_planned + "T00:00:00"), "dd/MM/yyyy", { locale: ptBR })
                            : "—"}
                        </p>
                      )}
                    </div>
                    {project.contract_value != null && (
                      <div className="text-sm text-right flex-shrink-0">
                        <p className="text-muted-foreground">Contrato</p>
                        <p className="font-medium">{formatCurrency(project.contract_value)}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
