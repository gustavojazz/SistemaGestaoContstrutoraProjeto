"use client"

import { useState, useTransition, useRef } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createPurchase } from "@/lib/actions/materials"
import { extractErrorMessage } from "@/lib/utils"

interface Material { id: string; name: string; unit: string }
interface Supplier { id: string; name: string }

interface PurchaseItem {
  _key: number
  material_id: string
  quantity: number
  unit_cost: number
}

interface Props {
  projectId: string
  materials: Material[]
  suppliers?: Supplier[]
}

const EMPTY_ITEM = (key: number): PurchaseItem => ({ _key: key, material_id: "", quantity: 1, unit_cost: 0 })

export function NewPurchaseDialog({ projectId, materials, suppliers = [] }: Props) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [items, setItems] = useState<PurchaseItem[]>([EMPTY_ITEM(0)])
  const [supplierId, setSupplierId] = useState("")
  const keyCounter = useRef(1)

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      setError(null)
      setItems([EMPTY_ITEM(0)])
      setSupplierId("")
      keyCounter.current = 1
    }
    setOpen(newOpen)
  }

  function addItem() {
    setItems((prev) => [...prev, EMPTY_ITEM(keyCounter.current++)])
  }

  function removeItem(key: number) {
    setItems((prev) => prev.filter((item) => item._key !== key))
  }

  function updateItem(key: number, field: keyof Omit<PurchaseItem, "_key">, value: string | number) {
    setItems((prev) => prev.map((item) => item._key === key ? { ...item, [field]: value } : item))
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const filledItems = items.filter((item) => item.material_id)
    if (filledItems.length === 0) {
      setError("Adicione pelo menos um item com material selecionado.")
      return
    }
    const invalidItems = filledItems.filter((item) => item.quantity <= 0 || item.unit_cost <= 0)
    if (invalidItems.length > 0) {
      setError("Todos os itens precisam ter quantidade e custo unitário maiores que zero.")
      return
    }

    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createPurchase(formData, filledItems.map(({ _key, ...rest }) => rest))
      if (result.success) {
        setItems([EMPTY_ITEM(0)])
        setSupplierId("")
        keyCounter.current = 1
        setOpen(false)
      } else {
        setError(extractErrorMessage(result.error) ?? "Erro ao registrar compra. Tente novamente.")
      }
    })
  }

  const total = items.reduce((s, i) => s + i.quantity * i.unit_cost, 0)

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-1" aria-hidden="true" />
          Nova Compra
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Registrar Compra de Materiais</DialogTitle>
          <DialogDescription>Adicione os itens comprados, fornecedor e nota fiscal.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="project_id" value={projectId} />
          {supplierId && <input type="hidden" name="supplier_id" value={supplierId} />}
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 p-3 rounded-md">
              {error}
            </p>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="purchase_date">Data da Compra *</Label>
              <Input id="purchase_date" name="purchase_date" type="date" required defaultValue={new Date().toISOString().split("T")[0]} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoice_number">Nº Nota Fiscal</Label>
              <Input id="invoice_number" name="invoice_number" placeholder="Opcional" />
            </div>
          </div>
          {suppliers.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="purchase-supplier">Fornecedor</Label>
              <Select value={supplierId} onValueChange={setSupplierId}>
                <SelectTrigger id="purchase-supplier">
                  <SelectValue placeholder="Selecionar fornecedor (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Itens da Compra *</Label>
              <Button type="button" size="sm" variant="outline" onClick={addItem} className="h-7 text-xs">
                <Plus className="h-3 w-3 mr-1" aria-hidden="true" />
                Adicionar item
              </Button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {items.map((item, index) => {
                const material = materials.find((m) => m.id === item.material_id)
                return (
                  <div key={item._key} className="grid grid-cols-[1fr_80px_100px_32px] gap-2 items-end">
                    <div>
                      {index === 0 && <Label className="text-xs text-muted-foreground mb-1 block">Material</Label>}
                      <Select
                        value={item.material_id}
                        onValueChange={(v) => updateItem(item._key, "material_id", v)}
                      >
                        <SelectTrigger className="h-8 text-sm">
                          <SelectValue placeholder="Selecionar" />
                        </SelectTrigger>
                        <SelectContent>
                          {materials.map((m) => (
                            <SelectItem key={m.id} value={m.id}>
                              {m.name} ({m.unit})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      {index === 0 && <Label className="text-xs text-muted-foreground mb-1 block">Qtd {material ? `(${material.unit})` : ""}</Label>}
                      <Input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={item.quantity}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value)
                          if (!isNaN(val)) updateItem(item._key, "quantity", val)
                        }}
                        className="h-8 text-sm"
                      />
                    </div>
                    <div>
                      {index === 0 && <Label className="text-xs text-muted-foreground mb-1 block">Custo Unit. (R$)</Label>}
                      <Input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={item.unit_cost}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value)
                          if (!isNaN(val)) updateItem(item._key, "unit_cost", val)
                        }}
                        className="h-8 text-sm"
                      />
                    </div>
                    <div>
                      {index === 0 && <div className="h-5 mb-1" />}
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive"
                        onClick={() => removeItem(item._key)}
                        disabled={items.length === 1}
                        aria-label="Remover item"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
            {total > 0 && (
              <p className="text-sm text-right font-medium pt-1 border-t">
                Total: R$ {total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending || materials.length === 0}>
              {isPending ? "Salvando..." : "Registrar Compra"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
