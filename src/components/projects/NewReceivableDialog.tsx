"use client"

import { useState, useTransition, useRef } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createReceivable } from "@/lib/actions/financial"
import { extractErrorMessage } from "@/lib/utils"

export function NewReceivableDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState("pending")
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      setError(null)
      setStatus("pending")
    }
    setOpen(newOpen)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createReceivable(formData)
      if (result.success) {
        formRef.current?.reset()
        setStatus("pending")
        setOpen(false)
      } else {
        setError(extractErrorMessage(result.error) ?? "Erro ao salvar. Tente novamente.")
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Plus className="h-4 w-4 mr-1" aria-hidden="true" />
          Nova Parcela
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova Parcela a Receber</DialogTitle>
          <DialogDescription>Registre uma parcela de recebimento do cliente.</DialogDescription>
        </DialogHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="project_id" value={projectId} />
          <input type="hidden" name="status" value={status} />
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 p-3 rounded-md">
              {error}
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="rec-description">Descrição *</Label>
            <Input id="rec-description" name="description" placeholder="Ex: Parcela 1/3 — medição de junho" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rec-amount">Valor (R$) *</Label>
              <Input id="rec-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0,00" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rec-due_date">Vencimento *</Label>
              <Input id="rec-due_date" name="due_date" type="date" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="rec-status">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="rec-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pendente</SelectItem>
                <SelectItem value="received">Recebido</SelectItem>
                <SelectItem value="overdue">Vencido</SelectItem>
                <SelectItem value="cancelled">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando..." : "Salvar Parcela"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
