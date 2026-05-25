"use client"

import { useState, useTransition, useRef } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createUsage } from "@/lib/actions/materials"
import { extractErrorMessage } from "@/lib/utils"

interface Material { id: string; name: string; unit: string }

interface Props {
  projectId: string
  materials: Material[]
}

export function NewUsageDialog({ projectId, materials }: Props) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [materialId, setMaterialId] = useState("")
  const formRef = useRef<HTMLFormElement>(null)

  const selectedMaterial = materials.find((m) => m.id === materialId) ?? null

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      setError(null)
      setMaterialId("")
    }
    setOpen(newOpen)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createUsage(formData)
      if (result.success) {
        formRef.current?.reset()
        setMaterialId("")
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
          Registrar Consumo
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registrar Consumo em Campo</DialogTitle>
          <DialogDescription>Informe o material, quantidade consumida e data.</DialogDescription>
        </DialogHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="project_id" value={projectId} />
          <input type="hidden" name="material_id" value={materialId} />
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 p-3 rounded-md">
              {error}
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="usage-material">Material *</Label>
            {materials.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum material cadastrado.{" "}
                <a href="/materials/new" className="underline">Cadastrar agora</a>
              </p>
            ) : (
              <Select value={materialId} onValueChange={setMaterialId}>
                <SelectTrigger id="usage-material">
                  <SelectValue placeholder="Selecionar material" />
                </SelectTrigger>
                <SelectContent>
                  {materials.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name} ({m.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="usage-quantity">
                Quantidade {selectedMaterial ? `(${selectedMaterial.unit})` : ""} *
              </Label>
              <Input id="usage-quantity" name="quantity" type="number" min="0.01" step="0.01" placeholder="0" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="usage-date">Data *</Label>
              <Input id="usage-date" name="date" type="date" required defaultValue={new Date().toISOString().split("T")[0]} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="usage-notes">Observações</Label>
            <Input id="usage-notes" name="notes" placeholder="Opcional" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending || !materialId || materials.length === 0}>
              {isPending ? "Salvando..." : "Registrar Consumo"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
