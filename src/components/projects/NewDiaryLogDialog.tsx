"use client"

import { useState, useTransition, useRef } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { createOrUpdateDailyLog } from "@/lib/actions/diary"
import { extractErrorMessage } from "@/lib/utils"

export function NewDiaryLogDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [weather, setWeather] = useState("")
  const formRef = useRef<HTMLFormElement>(null)

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      setError(null)
      setWeather("")
    }
    setOpen(newOpen)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createOrUpdateDailyLog(formData)
      if (result.success) {
        formRef.current?.reset()
        setWeather("")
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
          Novo Registro
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Registro do Diário de Obra</DialogTitle>
          <DialogDescription>Registre as atividades, clima e ocorrências do dia.</DialogDescription>
        </DialogHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="project_id" value={projectId} />
          <input type="hidden" name="weather" value={weather} />
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 p-3 rounded-md">
              {error}
            </p>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="diary-date">Data *</Label>
              <Input id="diary-date" name="date" type="date" required defaultValue={new Date().toISOString().split("T")[0]} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="diary-weather">Clima</Label>
              <Select value={weather} onValueChange={setWeather}>
                <SelectTrigger id="diary-weather">
                  <SelectValue placeholder="Selecionar" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sunny">Ensolarado</SelectItem>
                  <SelectItem value="cloudy">Nublado</SelectItem>
                  <SelectItem value="rainy">Chuvoso</SelectItem>
                  <SelectItem value="stopped">Paralisado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="activities">Atividades realizadas</Label>
            <Textarea
              id="activities"
              name="activities"
              placeholder="Descreva as atividades realizadas no dia..."
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="issues">Problemas / Ocorrências</Label>
            <Textarea
              id="issues"
              name="issues"
              placeholder="Registre problemas, acidentes ou ocorrências relevantes..."
              rows={2}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="Outras informações relevantes..."
              rows={2}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando..." : "Salvar Registro"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
