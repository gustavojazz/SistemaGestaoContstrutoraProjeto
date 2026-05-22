import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { formatDate } from "@/lib/utils"

interface Props { params: Promise<{ id: string }> }

export default async function PhotosPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("profiles").select("tenant_id").eq("id", user.id).single()
  if (!profile) redirect("/login")

  const { data: photos } = await supabase
    .from("project_photos")
    .select("id, storage_path, caption, taken_at")
    .eq("project_id", id)
    .eq("tenant_id", profile.tenant_id)
    .order("taken_at", { ascending: false })

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Galeria de Fotos</h2>

      {photos?.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-12">Nenhuma foto cadastrada.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {photos?.map((photo) => {
            const { data: { publicUrl } } = supabase.storage.from("photos").getPublicUrl(photo.storage_path)
            return (
              <div key={photo.id} className="space-y-1">
                <div className="aspect-square rounded-md overflow-hidden bg-muted">
                  <img
                    src={publicUrl}
                    alt={photo.caption ?? "Foto da obra"}
                    className="w-full h-full object-cover"
                  />
                </div>
                {photo.caption && <p className="text-xs text-muted-foreground truncate">{photo.caption}</p>}
                <p className="text-xs text-muted-foreground">{formatDate(photo.taken_at.split("T")[0])}</p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
