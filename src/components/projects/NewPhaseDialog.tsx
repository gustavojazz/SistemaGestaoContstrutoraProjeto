"use client"

import { useState, useTransition, useRef } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createPhase } from "@/lib/actions/budget"
import { extractErrorMessage } from "@/lib/utils"

export function NewPhaseDialog({ projectId }: { projectId: string }) {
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
      const result = await createPhase(formData)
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
        <Button size="sm">
          <Plus className="h-4 w-4 mr-1" aria-hidden="true" />
          Nova Fase
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova Fase de Orçamento</DialogTitle>
          <DialogDescription>Defina o nome, ordem e peso da nova fase.</DialogDescription>
        </DialogHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="project_id" value={projectId} />
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 p-3 rounded-md">
              {error}
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="phase-name">Nome da Fase *</Label>
            <Input id="phase-name" name="name" placeholder="Ex: Fundação, Estrutura, Acabamento..." required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="order_index">Ordem</Label>
              <Input id="order_index" name="order_index" type="number" min="0" defaultValue="0" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weight">Peso</Label>
              <Input id="weight" name="weight" type="number" min="0" step="0.1" defaultValue="1" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando..." : "Salvar Fase"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
