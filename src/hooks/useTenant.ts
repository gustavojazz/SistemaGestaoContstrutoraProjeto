"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

interface Tenant {
  id: string
  name: string
}

export function useTenant() {
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    async function fetchTenant() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }

      const { data: profile } = await supabase
        .from("profiles")
        .select("tenant_id")
        .eq("id", user.id)
        .single()

      if (!profile) { setLoading(false); return }

      const { data } = await supabase
        .from("tenants")
        .select("id, name")
        .eq("id", profile.tenant_id)
        .single()

      setTenant(data)
      setLoading(false)
    }

    fetchTenant()
  }, [])

  return { tenant, loading }
}
