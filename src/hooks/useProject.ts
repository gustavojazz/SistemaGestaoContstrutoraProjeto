"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"

interface Project {
  id: string
  name: string
  status: string
  type: string | null
  start_date: string | null
  end_date_planned: string | null
  total_budget: number | null
  contract_value: number | null
  description: string | null
}

export function useProject(projectId: string) {
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    const supabase = createClient()
    const { data, error: err } = await supabase
      .from("projects")
      .select("id, name, status, type, start_date, end_date_planned, total_budget, contract_value, description")
      .eq("id", projectId)
      .single()

    if (err) setError(err.message)
    else setProject(data)
    setLoading(false)
  }, [projectId])

  // eslint-disable-next-line react-hooks/set-state-in-effect -- setState only runs after await, not synchronously
  useEffect(() => { refetch() }, [refetch])

  return { project, loading, error, refetch }
}
