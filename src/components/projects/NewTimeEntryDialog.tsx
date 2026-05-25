"use client"

import { useState, useTransition, useRef } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createTimeEntry } from "@/lib/actions/team"
import { extractErrorMessage } from "@/lib/utils"

interface Employee { id: string; name: string; role: string | null }

interface Props {
  projectId: string
  employees: Employee[]
}

export function NewTimeEntryDialog({ projectId, employees }: Props) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [fullDay, setFullDay] = useState(true)
  const [employeeId, setEmployeeId] = useState("")
  const formRef = useRef<HTMLFormElement>(null)

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      setError(null)
      setFullDay(true)
      setEmployeeId("")
    }
    setOpen(newOpen)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    if (!employeeId) {
      setError("Selecione um funcionário.")
      return
    }
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createTimeEntry(formData)
      if (result.success) {
        formRef.current?.reset()
        setFullDay(true)
        setEmployeeId("")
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
          Registrar Apontamento
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registrar Apontamento de Mão de Obra</DialogTitle>
          <DialogDescription>Registre horas ou diária trabalhada por um funcionário.</DialogDescription>
        </DialogHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="project_id" value={projectId} />
          <input type="hidden" name="employee_id" value={employeeId} />
          <input type="hidden" name="full_day" value={fullDay ? "true" : "false"} />
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 p-3 rounded-md">
              {error}
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="te-employee">Funcionário *</Label>
            {employees.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum funcionário cadastrado.{" "}
                <a href="/employees/new" className="underline">Cadastrar agora</a>
              </p>
            ) : (
              <Select value={employeeId} onValueChange={setEmployeeId}>
                <SelectTrigger id="te-employee">
                  <SelectValue placeholder="Selecionar funcionário" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.name}{emp.role ? ` — ${emp.role}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="te-date">Data *</Label>
            <Input id="te-date" name="date" type="date" required defaultValue={new Date().toISOString().split("T")[0]} />
          </div>
          <div className="space-y-2">
            <Label>Tipo de apontamento</Label>
            <div className="flex gap-3">
              <Button
                type="button"
                variant={fullDay ? "default" : "outline"}
                size="sm"
                onClick={() => setFullDay(true)}
              >
                Diária
              </Button>
              <Button
                type="button"
                variant={!fullDay ? "default" : "outline"}
                size="sm"
                onClick={() => setFullDay(false)}
              >
                Por horas
              </Button>
            </div>
          </div>
          {!fullDay && (
            <div className="space-y-2">
              <Label htmlFor="te-hours">Horas trabalhadas *</Label>
              <Input id="te-hours" name="hours" type="number" min="0.5" max="24" step="0.5" placeholder="Ex: 8" required />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="te-notes">Observações</Label>
            <Input id="te-notes" name="notes" placeholder="Opcional" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending || employees.length === 0}>
              {isPending ? "Salvando..." : "Salvar Apontamento"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
