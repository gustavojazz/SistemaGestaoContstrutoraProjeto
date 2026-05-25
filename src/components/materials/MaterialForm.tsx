"use client"

import { useActionState } from "react"
import { createMaterialWithState } from "@/lib/actions/materials"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SubmitButton } from "@/components/shared/SubmitButton"
import { FieldError } from "@/components/shared/FieldError"
import Link from "next/link"

export function MaterialForm() {
  const [state, formAction] = useActionState(createMaterialWithState, null)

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
        <Label htmlFor="name">Nome do Material *</Label>
        <Input id="name" name="name" placeholder="Ex: Cimento CP-II" required />
        <FieldError errors={fieldErrors.name} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="unit">Unidade de Medida *</Label>
          <Input id="unit" name="unit" placeholder="Ex: sc, m², m³, kg, L" required />
          <FieldError errors={fieldErrors.unit} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Categoria</Label>
          <Input id="category" name="category" placeholder="Ex: Alvenaria, Estrutura" />
          <FieldError errors={fieldErrors.category} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="min_stock">Estoque Mínimo</Label>
        <Input
          id="min_stock"
          name="min_stock"
          type="number"
          step="0.01"
          min="0"
          defaultValue="0"
          placeholder="0"
        />
        <p className="text-xs text-muted-foreground">Quantidade mínima para alerta de reposição.</p>
        <FieldError errors={fieldErrors.min_stock} />
      </div>

      <div className="flex gap-3 pt-2">
        <SubmitButton loadingText="Salvando...">Salvar Material</SubmitButton>
        <Button type="button" variant="outline" asChild>
          <Link href="/materials">Cancelar</Link>
        </Button>
      </div>
    </form>
  )
}
