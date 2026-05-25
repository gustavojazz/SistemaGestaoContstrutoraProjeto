import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency, formatDate } from "@/lib/utils"
import { NewPurchaseDialog } from "@/components/projects/NewPurchaseDialog"
import { NewUsageDialog } from "@/components/projects/NewUsageDialog"

interface Props { params: Promise<{ id: string }> }

export default async function MaterialsPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id, role").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const [purchasesResult, usagesResult, materialsResult, suppliersResult] = await Promise.all([
    supabase
      .from("material_purchases")
      .select("*, suppliers(name), material_purchase_items(*, materials(name, unit))")
      .eq("project_id", id)
      .eq("tenant_id", profile.tenant_id)
      .order("purchase_date", { ascending: false }),
    supabase
      .from("material_usages")
      .select("*, materials(name, unit)")
      .eq("project_id", id)
      .eq("tenant_id", profile.tenant_id)
      .order("date", { ascending: false }),
    supabase
      .from("materials")
      .select("id, name, unit")
      .eq("tenant_id", profile.tenant_id)
      .order("name"),
    supabase
      .from("suppliers")
      .select("id, name")
      .eq("tenant_id", profile.tenant_id)
      .order("name"),
  ])

  const purchases = purchasesResult.data ?? []
  const usages = usagesResult.data ?? []
  const materials = materialsResult.data ?? []
  const suppliers = suppliersResult.data ?? []

  const totalCompras = purchases.reduce((s, p) => s + (p.total_amount ?? 0), 0)
  const canEdit = ["admin", "engineer", "foreman"].includes(profile.role)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold">Materiais e Compras</h2>
          <span className="text-sm text-muted-foreground">
            Total compras: <strong>{formatCurrency(totalCompras)}</strong>
          </span>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <NewPurchaseDialog projectId={id} materials={materials} suppliers={suppliers} />
            <NewUsageDialog projectId={id} materials={materials} />
          </div>
        )}
      </div>

      <div>
        <h3 className="font-medium mb-3">Compras</h3>
        {purchases.length === 0 ? (
          <Card>
            <CardContent className="py-6 text-center text-muted-foreground text-sm">
              Nenhuma compra registrada.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {purchases.map((p) => {
              const items = (p.material_purchase_items as { id: string; materials: { name: string; unit: string } | null; quantity: number; unit_cost: number; total_cost: number }[]) ?? []
              return (
                <Card key={p.id}>
                  <CardContent className="py-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="font-medium">{formatDate(p.purchase_date)}</span>
                      {p.suppliers && <span className="text-muted-foreground">{(p.suppliers as { name: string }).name}</span>}
                      <span className="font-medium">{formatCurrency(p.total_amount ?? 0)}</span>
                    </div>
                    <div className="space-y-1">
                      {items.map((item) => (
                        <div key={item.id} className="flex justify-between text-xs text-muted-foreground">
                          <span>{item.materials?.name} ({item.materials?.unit})</span>
                          <span>{item.quantity} × {formatCurrency(item.unit_cost)} = {formatCurrency(item.total_cost)}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      <div>
        <h3 className="font-medium mb-3">Consumo em Campo</h3>
        {usages.length === 0 ? (
          <Card>
            <CardContent className="py-6 text-center text-muted-foreground text-sm">
              Nenhum consumo registrado.
            </CardContent>
          </Card>
        ) : (
          <div className="rounded-md border overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Data</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Material</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Quantidade</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Obs.</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {usages.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">{formatDate(u.date)}</td>
                    <td className="px-4 py-3">{(u.materials as { name: string; unit: string } | null)?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-right">
                      {u.quantity} {(u.materials as { name: string; unit: string } | null)?.unit ?? ""}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{u.notes ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
