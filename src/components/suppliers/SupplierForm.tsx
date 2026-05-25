"use client"

import { useActionState } from "react"
import { createSupplierWithState } from "@/lib/actions/suppliers"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SubmitButton } from "@/components/shared/SubmitButton"
import { FieldError } from "@/components/shared/FieldError"
import Link from "next/link"

export function SupplierForm() {
  const [state, formAction] = useActionState(createSupplierWithState, null)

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
        <Label htmlFor="name">Nome / Razão Social *</Label>
        <Input id="name" name="name" placeholder="Ex: Materiais Silva Ltda" required />
        <FieldError errors={fieldErrors.name} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="document">CPF / CNPJ</Label>
          <Input id="document" name="document" placeholder="00.000.000/0000-00" />
          <FieldError errors={fieldErrors.document} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Telefone</Label>
          <Input id="phone" name="phone" placeholder="(11) 99999-9999" />
          <FieldError errors={fieldErrors.phone} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" placeholder="contato@fornecedor.com" />
        <FieldError errors={fieldErrors.email} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="supplier-type">Tipo de Fornecedor</Label>
        <Select name="type">
          <SelectTrigger id="supplier-type">
            <SelectValue placeholder="Selecionar tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="material">Material</SelectItem>
            <SelectItem value="service">Serviço</SelectItem>
            <SelectItem value="both">Material e Serviço</SelectItem>
          </SelectContent>
        </Select>
        <FieldError errors={fieldErrors.type} />
      </div>

      <div className="flex gap-3 pt-2">
        <SubmitButton loadingText="Salvando...">Salvar Fornecedor</SubmitButton>
        <Button type="button" variant="outline" asChild>
          <Link href="/suppliers">Cancelar</Link>
        </Button>
      </div>
    </form>
  )
}
