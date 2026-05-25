"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { updateStageProgress } from "@/lib/actions/schedule"

interface Props {
  stageId: string
  projectId: string
  currentPct: number
}

export function StageProgressInput({ stageId, projectId, currentPct }: Props) {
  const [value, setValue] = useState(currentPct)
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)

  function handleSave() {
    startTransition(async () => {
      await updateStageProgress(stageId, value, projectId)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  return (
    <div className="flex items-center gap-2 mt-2">
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all"
          style={{ width: `${value}%` }}
        />
      </div>
      <Input
        type="number"
        min={0}
        max={100}
        value={value}
        onChange={(e) => {
          const val = Number(e.target.value)
          if (!isNaN(val)) setValue(Math.min(100, Math.max(0, val)))
        }}
        className="w-16 h-7 text-xs text-right px-2"
      />
      <span className="text-xs text-muted-foreground">%</span>
      <Button
        size="sm"
        variant={saved ? "outline" : "default"}
        className="h-7 px-2 text-xs"
        onClick={handleSave}
        disabled={isPending || saved || value === currentPct}
      >
        {saved ? "Salvo" : isPending ? "..." : "Salvar"}
      </Button>
    </div>
  )
}
