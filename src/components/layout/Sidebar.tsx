"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard, FolderKanban, Users, Truck, Package,
  BarChart3, Settings, Building2, HardHat,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { UserRole } from "@/types/app"

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  roles: UserRole[]
}

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "engineer", "foreman"] },
  { href: "/projects", label: "Obras", icon: FolderKanban, roles: ["admin", "engineer", "foreman"] },
  { href: "/clients", label: "Clientes", icon: Users, roles: ["admin", "engineer"] },
  { href: "/employees", label: "Equipe", icon: HardHat, roles: ["admin", "engineer"] },
  { href: "/suppliers", label: "Fornecedores", icon: Truck, roles: ["admin", "engineer"] },
  { href: "/materials", label: "Materiais", icon: Package, roles: ["admin", "engineer"] },
  { href: "/reports", label: "Relatórios", icon: BarChart3, roles: ["admin", "engineer"] },
  { href: "/settings", label: "Configurações", icon: Settings, roles: ["admin"] },
]

interface SidebarProps {
  userRole: UserRole
  tenantName: string
}

export function Sidebar({ userRole, tenantName }: SidebarProps) {
  const pathname = usePathname()

  const visibleItems = navItems.filter((item) => item.roles.includes(userRole))

  return (
    <aside className="flex h-full w-60 flex-col border-r bg-sidebar-background">
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <Building2 className="h-5 w-5 text-primary" />
        <span className="font-semibold text-sm truncate">{tenantName}</span>
      </div>
      <nav className="flex-1 space-y-1 p-2 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon
          const isActive = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
