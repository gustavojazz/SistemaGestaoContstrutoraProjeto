"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import type { UserRole } from "@/types/app"

interface Tab {
  href: string
  label: string
  roles: UserRole[]
}

function getTabs(projectId: string): Tab[] {
  const base = `/projects/${projectId}`
  return [
    { href: base, label: "Dashboard", roles: ["admin", "engineer", "foreman"] },
    { href: `${base}/budget`, label: "Orçamento", roles: ["admin", "engineer"] },
    { href: `${base}/schedule`, label: "Cronograma", roles: ["admin", "engineer", "foreman"] },
    { href: `${base}/financial`, label: "Financeiro", roles: ["admin", "engineer"] },
    { href: `${base}/team`, label: "Equipe", roles: ["admin", "engineer", "foreman"] },
    { href: `${base}/materials`, label: "Materiais", roles: ["admin", "engineer", "foreman"] },
    { href: `${base}/diary`, label: "Diário", roles: ["admin", "engineer", "foreman"] },
    { href: `${base}/photos`, label: "Fotos", roles: ["admin", "engineer", "foreman"] },
  ]
}

interface ProjectTabsProps {
  projectId: string
  userRole: UserRole
}

export function ProjectTabs({ projectId, userRole }: ProjectTabsProps) {
  const pathname = usePathname()
  const tabs = getTabs(projectId).filter((t) => t.roles.includes(userRole))

  return (
    <nav className="flex gap-1 border-b px-4 overflow-x-auto">
      {tabs.map((tab) => {
        const isActive =
          tab.href === `/projects/${projectId}`
            ? pathname === tab.href
            : pathname.startsWith(tab.href)

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "px-4 py-3 text-sm whitespace-nowrap border-b-2 transition-colors",
              isActive
                ? "border-primary text-primary font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}
