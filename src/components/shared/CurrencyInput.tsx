"use client"

import { Input } from "@/components/ui/input"
import { useState } from "react"

interface CurrencyInputProps {
  name: string
  value?: number
  onChange?: (value: number) => void
  placeholder?: string
  disabled?: boolean
  required?: boolean
}

export function CurrencyInput({ name, value, onChange, placeholder = "R$ 0,00", disabled, required }: CurrencyInputProps) {
  const formatDisplay = (num: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(num)

  const [display, setDisplay] = useState(value !== undefined ? formatDisplay(value) : "")

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "")
    const numericValue = Number(raw) / 100
    setDisplay(raw ? formatDisplay(numericValue) : "")
    onChange?.(numericValue)
  }

  return (
    <>
      <Input
        type="text"
        inputMode="numeric"
        value={display}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
      />
      <input type="hidden" name={name} value={value ?? ""} />
    </>
  )
}
