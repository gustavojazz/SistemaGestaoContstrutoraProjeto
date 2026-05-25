"use client"

import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { updateEntryStatus, markReceivableReceived } from "@/lib/actions/financial"

interface EntryStatusButtonProps {
  entryId: string
  projectId: string
  currentStatus: string
}

export function EntryStatusButton({ entryId, projectId, currentStatus }: EntryStatusButtonProps) {
  const [isPending, startTransition] = useTransition()

  if (currentStatus === "paid" || currentStatus === "cancelled") return null

  function handleMarkPaid() {
    startTransition(async () => {
      await updateEntryStatus(entryId, "paid", projectId)
    })
  }

  return (
    <Button
      size="sm"
      variant="outline"
      className="h-6 px-2 text-xs"
      onClick={handleMarkPaid}
      disabled={isPending}
    >
      {isPending ? "..." : "Marcar pago"}
    </Button>
  )
}

interface ReceivableStatusButtonProps {
  receivableId: string
  projectId: string
  currentStatus: string
}

export function ReceivableStatusButton({ receivableId, projectId, currentStatus }: ReceivableStatusButtonProps) {
  const [isPending, startTransition] = useTransition()

  if (currentStatus === "received" || currentStatus === "cancelled") return null

  function handleMarkReceived() {
    startTransition(async () => {
      await markReceivableReceived(receivableId, projectId)
    })
  }

  return (
    <Button
      size="sm"
      variant="outline"
      className="h-6 px-2 text-xs"
      onClick={handleMarkReceived}
      disabled={isPending}
    >
      {isPending ? "..." : "Marcar recebido"}
    </Button>
  )
}
