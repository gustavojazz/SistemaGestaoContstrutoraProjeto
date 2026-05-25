"use client"

import { useActionState } from "react"
import { createProjectWithState } from "@/lib/actions/projects"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SubmitButton } from "@/components/shared/SubmitButton"
import { FieldError } from "@/components/shared/FieldError"
import Link from "next/link"

interface Client {
  id: string
  name: string
}

interface ProjectFormProps {
  clients: Client[]
  defaultClientId?: string
}

export function ProjectForm({ clients, defaultClientId }: ProjectFormProps) {
  const [state, formAction] = useActionState(createProjectWithState, null)

  const fieldErrors = state?.error && typeof state.error !== "string" ? state.error : {}
  const globalError = state?.error && typeof state.error === "string" ? state.error : null

  return (
    <form action={formAction} className="space-y-4">
      {globalError && (
        <div
          role="alert"
          className="text-sm text-destructive bg-destructive/10 border border-destructive/20 p-3 rounded-md"
        >
          {globalError}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Nome da Obra *</Label>
        <Input id="name" name="name" placeholder="Ex: Residência Silva" required />
        <FieldError errors={fieldErrors.name} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Endereço</Label>
        <Input id="address" name="address" placeholder="Rua, número, bairro, cidade" />
        <FieldError errors={fieldErrors.address} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="project-type">Tipo de Obra</Label>
          <Select name="type">
            <SelectTrigger id="project-type">
              <SelectValue placeholder="Selecionar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="residential">Residencial</SelectItem>
              <SelectItem value="commercial">Comercial</SelectItem>
              <SelectItem value="renovation">Reforma</SelectItem>
              <SelectItem value="other">Outro</SelectItem>
            </SelectContent>
          </Select>
          <FieldError errors={fieldErrors.type} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="project-client">Cliente</Label>
          <Select name="client_id" defaultValue={defaultClientId}>
            <SelectTrigger id="project-client">
              <SelectValue placeholder="Selecionar cliente" />
            </SelectTrigger>
            <SelectContent>
              {clients.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={fieldErrors.client_id} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start_date">Data de Início</Label>
          <Input id="start_date" name="start_date" type="date" />
          <FieldError errors={fieldErrors.start_date} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="end_date_planned">Término Previsto</Label>
          <Input id="end_date_planned" name="end_date_planned" type="date" />
          <FieldError errors={fieldErrors.end_date_planned} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="total_budget">Orçamento Total (R$)</Label>
          <Input id="total_budget" name="total_budget" type="number" step="0.01" min="0" placeholder="0,00" />
          <FieldError errors={fieldErrors.total_budget} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contract_value">Valor do Contrato (R$)</Label>
          <Input id="contract_value" name="contract_value" type="number" step="0.01" min="0" placeholder="0,00" />
          <FieldError errors={fieldErrors.contract_value} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Textarea id="description" name="description" rows={3} />
        <FieldError errors={fieldErrors.description} />
      </div>

      <div className="flex gap-3 pt-2">
        <SubmitButton loadingText="Criando obra...">Criar Obra</SubmitButton>
        <Button type="button" variant="outline" asChild>
          <Link href="/projects">Cancelar</Link>
        </Button>
      </div>
    </form>
  )
}
