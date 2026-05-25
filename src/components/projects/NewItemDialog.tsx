"use client"

import { useState, useTransition, useRef } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createItem } from "@/lib/actions/budget"
import { extractErrorMessage } from "@/lib/utils"

interface Props {
  phaseId: string
  projectId: string
}

export function NewItemDialog({ phaseId, projectId }: Props) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) setError(null)
    setOpen(newOpen)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createItem(formData)
      if (result.success) {
        formRef.current?.reset()
        setOpen(false)
      } else {
        setError(extractErrorMessage(result.error) ?? "Erro ao salvar. Tente novamente.")
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs">
          <Plus className="h-3 w-3 mr-1" aria-hidden="true" />
          Novo Item
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo Item de Orçamento</DialogTitle>
          <DialogDescription>Informe descrição, unidade, quantidade e custo unitário.</DialogDescription>
        </DialogHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="phase_id" value={phaseId} />
          <input type="hidden" name="project_id" value={projectId} />
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 p-3 rounded-md">
              {error}
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="description">Descrição *</Label>
            <Input id="description" name="description" placeholder="Ex: Concreto usinado fck 25MPa" required />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label htmlFor="unit">Unidade *</Label>
              <Input id="unit" name="unit" placeholder="m³, m², un" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantidade *</Label>
              <Input id="quantity" name="quantity" type="number" min="0" step="0.01" placeholder="0" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit_cost">Custo Unit. *</Label>
              <Input id="unit_cost" name="unit_cost" type="number" min="0" step="0.01" placeholder="0,00" required />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando..." : "Salvar Item"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
