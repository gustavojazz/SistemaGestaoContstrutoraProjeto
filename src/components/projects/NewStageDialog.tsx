"use client"

import { useState, useTransition, useRef } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createStage } from "@/lib/actions/schedule"
import { extractErrorMessage } from "@/lib/utils"

interface Profile { id: string; name: string }
interface Phase { id: string; name: string }

interface Props {
  projectId: string
  profiles?: Profile[]
  phases?: Phase[]
  stagesCount?: number
}

export function NewStageDialog({ projectId, profiles = [], phases = [], stagesCount = 0 }: Props) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [responsibleId, setResponsibleId] = useState("")
  const [budgetPhaseId, setBudgetPhaseId] = useState("")
  const formRef = useRef<HTMLFormElement>(null)

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      setError(null)
      setResponsibleId("")
      setBudgetPhaseId("")
    }
    setOpen(newOpen)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createStage(formData)
      if (result.success) {
        formRef.current?.reset()
        setResponsibleId("")
        setBudgetPhaseId("")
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
          Nova Etapa
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova Etapa do Cronograma</DialogTitle>
          <DialogDescription>Defina nome, datas e responsável pela etapa.</DialogDescription>
        </DialogHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="project_id" value={projectId} />
          <input type="hidden" name="order_index" value={stagesCount} />
          <input type="hidden" name="responsible_id" value={responsibleId} />
          <input type="hidden" name="budget_phase_id" value={budgetPhaseId} />
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 p-3 rounded-md">
              {error}
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="stage-name">Nome da Etapa *</Label>
            <Input id="stage-name" name="name" placeholder="Ex: Fundação, Alvenaria..." required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start_date_planned">Início Previsto</Label>
              <Input id="start_date_planned" name="start_date_planned" type="date" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end_date_planned">Término Previsto</Label>
              <Input id="end_date_planned" name="end_date_planned" type="date" />
            </div>
          </div>
          {profiles.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="stage-responsible">Responsável</Label>
              <Select value={responsibleId} onValueChange={setResponsibleId}>
                <SelectTrigger id="stage-responsible">
                  <SelectValue placeholder="Selecionar responsável" />
                </SelectTrigger>
                <SelectContent>
                  {profiles.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {phases.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="stage-phase">Fase do Orçamento</Label>
              <Select value={budgetPhaseId} onValueChange={setBudgetPhaseId}>
                <SelectTrigger id="stage-phase">
                  <SelectValue placeholder="Vincular a uma fase" />
                </SelectTrigger>
                <SelectContent>
                  {phases.map((ph) => (
                    <SelectItem key={ph.id} value={ph.id}>{ph.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando..." : "Salvar Etapa"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
