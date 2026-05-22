// Tipos de domínio da aplicação (complementam os tipos gerados pelo Supabase)

export type UserRole = "admin" | "engineer" | "foreman" | "client"

export type ProjectStatus = "budget" | "in_progress" | "completed" | "archived"
export type ProjectType = "residential" | "commercial" | "renovation" | "other"

export type FinancialEntryType = "expense" | "income"
export type FinancialEntryStatus = "pending" | "paid" | "cancelled"

export type ReceivableStatus = "pending" | "received" | "overdue" | "cancelled"

export type EmploymentType = "clt" | "autonomous" | "contractor"

export type WeatherCondition = "sunny" | "cloudy" | "rainy" | "stopped"

export type SupplierType = "material" | "service" | "both"

export interface UserProfile {
  id: string
  tenant_id: string
  name: string
  role: UserRole
  phone: string | null
  avatar_url: string | null
}

export interface ProjectKPIs {
  percentFisico: number
  percentFinanceiro: number
  saldoAtual: number
  proximosVencimentos: number
}

export interface CashFlowMonth {
  month: string
  entradas: number
  saidas: number
  saldo: number
  saldoAcumulado: number
}

export interface ActionResult<T = unknown> {
  data?: T
  error?: string | Record<string, string[]>
  success?: boolean
}
