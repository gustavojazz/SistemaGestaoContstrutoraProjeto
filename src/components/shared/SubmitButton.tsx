"use client"

import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import type { ComponentProps } from "react"

type SubmitButtonProps = Omit<ComponentProps<typeof Button>, "type" | "disabled"> & {
  loadingText?: string
}

export function SubmitButton({ children, loadingText, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending ? (loadingText ?? "Aguarde...") : children}
    </Button>
  )
}
