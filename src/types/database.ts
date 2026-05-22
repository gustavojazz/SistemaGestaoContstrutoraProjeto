// Este arquivo é gerado automaticamente pelo Supabase CLI.
// Após configurar o Supabase, execute:
//   supabase gen types typescript --local > src/types/database.ts
//
// Placeholder manual com todos os tipos necessários para type checking.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string
          name: string
          cnpj: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          cnpj?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          cnpj?: string | null
          created_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          tenant_id: string
          name: string
          role: "admin" | "engineer" | "foreman" | "client"
          phone: string | null
          avatar_url: string | null
          created_at: string
        }
        Insert: {
          id: string
          tenant_id: string
          name: string
          role: "admin" | "engineer" | "foreman" | "client"
          phone?: string | null
          avatar_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          name?: string
          role?: "admin" | "engineer" | "foreman" | "client"
          phone?: string | null
          avatar_url?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          }
        ]
      }
      clients: {
        Row: {
          id: string
          tenant_id: string
          name: string
          document: string | null
          email: string | null
          phone: string | null
          address: string | null
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          document?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          name?: string
          document?: string | null
          email?: string | null
          phone?: string | null
          address?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          }
        ]
      }
      projects: {
        Row: {
          id: string
          tenant_id: string
          client_id: string | null
          name: string
          address: string | null
          type: "residential" | "commercial" | "renovation" | "other" | null
          status: "budget" | "in_progress" | "completed" | "archived"
          start_date: string | null
          end_date_planned: string | null
          end_date_actual: string | null
          total_budget: number | null
          contract_value: number | null
          description: string | null
          portal_token: string | null
          portal_token_expires_at: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          client_id?: string | null
          name: string
          address?: string | null
          type?: "residential" | "commercial" | "renovation" | "other" | null
          status?: "budget" | "in_progress" | "completed" | "archived"
          start_date?: string | null
          end_date_planned?: string | null
          end_date_actual?: string | null
          total_budget?: number | null
          contract_value?: number | null
          description?: string | null
          portal_token?: string | null
          portal_token_expires_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          client_id?: string | null
          name?: string
          address?: string | null
          type?: "residential" | "commercial" | "renovation" | "other" | null
          status?: "budget" | "in_progress" | "completed" | "archived"
          start_date?: string | null
          end_date_planned?: string | null
          end_date_actual?: string | null
          total_budget?: number | null
          contract_value?: number | null
          description?: string | null
          portal_token?: string | null
          portal_token_expires_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          }
        ]
      }
      budget_phases: {
        Row: {
          id: string
          project_id: string
          tenant_id: string
          name: string
          order_index: number
          weight: number | null
        }
        Insert: {
          id?: string
          project_id: string
          tenant_id: string
          name: string
          order_index?: number
          weight?: number | null
        }
        Update: {
          id?: string
          project_id?: string
          tenant_id?: string
          name?: string
          order_index?: number
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "budget_phases_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          }
        ]
      }
      budget_items: {
        Row: {
          id: string
          phase_id: string
          tenant_id: string
          description: string
          unit: string
          quantity: number
          unit_cost: number
          total_cost: number
        }
        Insert: {
          id?: string
          phase_id: string
          tenant_id: string
          description: string
          unit: string
          quantity?: number
          unit_cost?: number
        }
        Update: {
          id?: string
          phase_id?: string
          tenant_id?: string
          description?: string
          unit?: string
          quantity?: number
          unit_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "budget_items_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "budget_phases"
            referencedColumns: ["id"]
          }
        ]
      }
      schedule_stages: {
        Row: {
          id: string
          project_id: string
          tenant_id: string
          budget_phase_id: string | null
          name: string
          start_date_planned: string | null
          end_date_planned: string | null
          start_date_actual: string | null
          end_date_actual: string | null
          completion_pct: number
          responsible_id: string | null
          order_index: number
          depends_on: string | null
        }
        Insert: {
          id?: string
          project_id: string
          tenant_id: string
          budget_phase_id?: string | null
          name: string
          start_date_planned?: string | null
          end_date_planned?: string | null
          start_date_actual?: string | null
          end_date_actual?: string | null
          completion_pct?: number
          responsible_id?: string | null
          order_index?: number
          depends_on?: string | null
        }
        Update: {
          id?: string
          project_id?: string
          tenant_id?: string
          budget_phase_id?: string | null
          name?: string
          start_date_planned?: string | null
          end_date_planned?: string | null
          start_date_actual?: string | null
          end_date_actual?: string | null
          completion_pct?: number
          responsible_id?: string | null
          order_index?: number
          depends_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "schedule_stages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "schedule_stages_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      financial_entries: {
        Row: {
          id: string
          project_id: string
          tenant_id: string
          type: "expense" | "income"
          category: string
          description: string
          amount: number
          date: string
          due_date: string | null
          paid_at: string | null
          status: "pending" | "paid" | "cancelled"
          payment_method: string | null
          supplier_id: string | null
          schedule_stage_id: string | null
          receipt_url: string | null
          auto_generated: boolean
          source_ref: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          tenant_id: string
          type: "expense" | "income"
          category: string
          description: string
          amount: number
          date: string
          due_date?: string | null
          paid_at?: string | null
          status?: "pending" | "paid" | "cancelled"
          payment_method?: string | null
          supplier_id?: string | null
          schedule_stage_id?: string | null
          receipt_url?: string | null
          auto_generated?: boolean
          source_ref?: string | null
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          tenant_id?: string
          type?: "expense" | "income"
          category?: string
          description?: string
          amount?: number
          date?: string
          due_date?: string | null
          paid_at?: string | null
          status?: "pending" | "paid" | "cancelled"
          payment_method?: string | null
          supplier_id?: string | null
          schedule_stage_id?: string | null
          receipt_url?: string | null
          auto_generated?: boolean
          source_ref?: string | null
          created_by?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_entries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          }
        ]
      }
      receivables: {
        Row: {
          id: string
          project_id: string
          tenant_id: string
          description: string
          amount: number
          due_date: string
          received_at: string | null
          status: "pending" | "received" | "overdue" | "cancelled"
          receipt_url: string | null
          created_by: string | null
        }
        Insert: {
          id?: string
          project_id: string
          tenant_id: string
          description: string
          amount: number
          due_date: string
          received_at?: string | null
          status?: "pending" | "received" | "overdue" | "cancelled"
          receipt_url?: string | null
          created_by?: string | null
        }
        Update: {
          id?: string
          project_id?: string
          tenant_id?: string
          description?: string
          amount?: number
          due_date?: string
          received_at?: string | null
          status?: "pending" | "received" | "overdue" | "cancelled"
          receipt_url?: string | null
          created_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "receivables_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          }
        ]
      }
      suppliers: {
        Row: {
          id: string
          tenant_id: string
          name: string
          document: string | null
          email: string | null
          phone: string | null
          type: "material" | "service" | "both" | null
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          document?: string | null
          email?: string | null
          phone?: string | null
          type?: "material" | "service" | "both" | null
        }
        Update: {
          id?: string
          tenant_id?: string
          name?: string
          document?: string | null
          email?: string | null
          phone?: string | null
          type?: "material" | "service" | "both" | null
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          }
        ]
      }
      employees: {
        Row: {
          id: string
          tenant_id: string
          name: string
          document: string | null
          role: string | null
          employment_type: "clt" | "autonomous" | "contractor" | null
          daily_rate: number | null
          hourly_rate: number | null
          active: boolean
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          document?: string | null
          role?: string | null
          employment_type?: "clt" | "autonomous" | "contractor" | null
          daily_rate?: number | null
          hourly_rate?: number | null
          active?: boolean
        }
        Update: {
          id?: string
          tenant_id?: string
          name?: string
          document?: string | null
          role?: string | null
          employment_type?: "clt" | "autonomous" | "contractor" | null
          daily_rate?: number | null
          hourly_rate?: number | null
          active?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "employees_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          }
        ]
      }
      time_entries: {
        Row: {
          id: string
          tenant_id: string
          project_id: string
          employee_id: string
          date: string
          hours: number | null
          full_day: boolean
          cost: number | null
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          project_id: string
          employee_id: string
          date: string
          hours?: number | null
          full_day?: boolean
          cost?: number | null
          notes?: string | null
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          project_id?: string
          employee_id?: string
          date?: string
          hours?: number | null
          full_day?: boolean
          cost?: number | null
          notes?: string | null
          created_by?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_entries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          }
        ]
      }
      materials: {
        Row: {
          id: string
          tenant_id: string
          name: string
          unit: string
          category: string | null
          min_stock: number
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          unit: string
          category?: string | null
          min_stock?: number
        }
        Update: {
          id?: string
          tenant_id?: string
          name?: string
          unit?: string
          category?: string | null
          min_stock?: number
        }
        Relationships: [
          {
            foreignKeyName: "materials_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          }
        ]
      }
      material_purchases: {
        Row: {
          id: string
          tenant_id: string
          project_id: string
          supplier_id: string | null
          schedule_stage_id: string | null
          purchase_date: string
          invoice_number: string | null
          invoice_url: string | null
          total_amount: number | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          project_id: string
          supplier_id?: string | null
          schedule_stage_id?: string | null
          purchase_date: string
          invoice_number?: string | null
          invoice_url?: string | null
          total_amount?: number | null
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          project_id?: string
          supplier_id?: string | null
          schedule_stage_id?: string | null
          purchase_date?: string
          invoice_number?: string | null
          invoice_url?: string | null
          total_amount?: number | null
          created_by?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "material_purchases_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          }
        ]
      }
      material_purchase_items: {
        Row: {
          id: string
          purchase_id: string
          material_id: string
          quantity: number
          unit_cost: number
          total_cost: number
        }
        Insert: {
          id?: string
          purchase_id: string
          material_id: string
          quantity: number
          unit_cost: number
        }
        Update: {
          id?: string
          purchase_id?: string
          material_id?: string
          quantity?: number
          unit_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "material_purchase_items_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "material_purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_purchase_items_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          }
        ]
      }
      material_usages: {
        Row: {
          id: string
          tenant_id: string
          project_id: string
          material_id: string
          schedule_stage_id: string | null
          quantity: number
          date: string
          notes: string | null
          created_by: string | null
        }
        Insert: {
          id?: string
          tenant_id: string
          project_id: string
          material_id: string
          schedule_stage_id?: string | null
          quantity: number
          date: string
          notes?: string | null
          created_by?: string | null
        }
        Update: {
          id?: string
          tenant_id?: string
          project_id?: string
          material_id?: string
          schedule_stage_id?: string | null
          quantity?: number
          date?: string
          notes?: string | null
          created_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "material_usages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_usages_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          }
        ]
      }
      daily_logs: {
        Row: {
          id: string
          project_id: string
          tenant_id: string
          date: string
          weather: "sunny" | "cloudy" | "rainy" | "stopped" | null
          activities: string | null
          issues: string | null
          notes: string | null
          created_by: string
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          tenant_id: string
          date: string
          weather?: "sunny" | "cloudy" | "rainy" | "stopped" | null
          activities?: string | null
          issues?: string | null
          notes?: string | null
          created_by: string
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          tenant_id?: string
          date?: string
          weather?: "sunny" | "cloudy" | "rainy" | "stopped" | null
          activities?: string | null
          issues?: string | null
          notes?: string | null
          created_by?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_logs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_logs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      project_photos: {
        Row: {
          id: string
          project_id: string
          tenant_id: string
          daily_log_id: string | null
          schedule_stage_id: string | null
          storage_path: string
          caption: string | null
          taken_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          project_id: string
          tenant_id: string
          daily_log_id?: string | null
          schedule_stage_id?: string | null
          storage_path: string
          caption?: string | null
          taken_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          project_id?: string
          tenant_id?: string
          daily_log_id?: string | null
          schedule_stage_id?: string | null
          storage_path?: string
          caption?: string | null
          taken_at?: string
          created_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_photos_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          }
        ]
      }
      invite_tokens: {
        Row: {
          id: string
          tenant_id: string
          email: string
          role: "admin" | "engineer" | "foreman" | "client"
          used_at: string | null
          expires_at: string
          created_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          email: string
          role: "admin" | "engineer" | "foreman" | "client"
          used_at?: string | null
          expires_at: string
          created_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          email?: string
          role?: "admin" | "engineer" | "foreman" | "client"
          used_at?: string | null
          expires_at?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invite_tokens_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
