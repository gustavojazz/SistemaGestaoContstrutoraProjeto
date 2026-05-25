"use client"

import { useActionState } from "react"
import { createEmployeeWithState } from "@/lib/actions/team"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SubmitButton } from "@/components/shared/SubmitButton"
import { FieldError } from "@/components/shared/FieldError"
import Link from "next/link"

export function EmployeeForm() {
  const [state, formAction] = useActionState(createEmployeeWithState, null)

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
        <Label htmlFor="name">Nome Completo *</Label>
        <Input id="name" name="name" placeholder="Ex: João da Silva" required />
        <FieldError errors={fieldErrors.name} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="document">CPF</Label>
          <Input id="document" name="document" placeholder="000.000.000-00" />
          <FieldError errors={fieldErrors.document} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="role">Função / Cargo</Label>
          <Input id="role" name="role" placeholder="Ex: Pedreiro, Mestre de Obras" />
          <FieldError errors={fieldErrors.role} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="employment-type">Vínculo Empregatício</Label>
        <Select name="employment_type">
          <SelectTrigger id="employment-type">
            <SelectValue placeholder="Selecionar vínculo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="clt">CLT</SelectItem>
            <SelectItem value="autonomous">Autônomo</SelectItem>
            <SelectItem value="contractor">Empreiteiro</SelectItem>
          </SelectContent>
        </Select>
        <FieldError errors={fieldErrors.employment_type} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="daily_rate">Valor da Diária (R$)</Label>
          <Input id="daily_rate" name="daily_rate" type="number" step="0.01" min="0" placeholder="0,00" />
          <FieldError errors={fieldErrors.daily_rate} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="hourly_rate">Valor da Hora (R$)</Label>
          <Input id="hourly_rate" name="hourly_rate" type="number" step="0.01" min="0" placeholder="0,00" />
          <FieldError errors={fieldErrors.hourly_rate} />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <SubmitButton loadingText="Salvando...">Salvar Funcionário</SubmitButton>
        <Button type="button" variant="outline" asChild>
          <Link href="/employees">Cancelar</Link>
        </Button>
      </div>
    </form>
  )
}
