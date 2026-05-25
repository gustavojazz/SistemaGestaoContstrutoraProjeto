import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number)
  return new Intl.DateTimeFormat("pt-BR").format(new Date(year, month - 1, day))
}

export function toISODate(date: Date): string {
  return date.toISOString().split("T")[0]
}

export function extractErrorMessage(error: unknown): string | null {
  if (!error) return null
  if (typeof error === "string") return error
  if (typeof error === "object") {
    const firstField = Object.values(error as Record<string, string[]>)[0]
    return Array.isArray(firstField) ? (firstField[0] ?? null) : String(firstField)
  }
  return "Erro desconhecido"
}

export function dbErrorMessage(message: string): string {
  if (message.includes("invalid input syntax for type date")) return "Data inválida. Verifique os campos de data."
  if (message.includes("invalid input syntax for type uuid")) return "Identificador inválido."
  if (message.includes("duplicate key value violates unique constraint")) return "Já existe um registro com esses dados."
  if (message.includes("violates foreign key constraint")) return "Referência inválida. Verifique os dados selecionados."
  if (message.includes("violates not-null constraint")) return "Campo obrigatório não preenchido."
  if (message.includes("value too long")) return "Um dos campos excede o tamanho máximo permitido."
  if (message.includes("permission denied")) return "Sem permissão para realizar esta operação."
  return "Erro ao salvar. Tente novamente."
}
