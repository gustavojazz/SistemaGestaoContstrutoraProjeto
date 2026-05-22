# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Project Overview

Multi-tenant SaaS platform for construction project management. Replaces scattered spreadsheets and WhatsApp-based coordination with integrated tracking of budgets, finances, schedules, labor, materials, and client relationships.

**Full requirements:** `prd.md`

---

## Commands

```bash
# Development
npm run dev           # Start dev server on http://localhost:3000

# Quality checks (run before committing)
npm run lint          # ESLint
npm run type-check    # TypeScript strict check
npm run build         # Production build

# Supabase
supabase db push                                         # Apply migrations
supabase gen types typescript > src/types/database.ts   # Regenerate DB types after schema changes
```

### Environment variables

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=    # server-side only — never expose to client
NEXT_PUBLIC_APP_URL=          # base URL for invite links and client portal
```

---

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14+ (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS + shadcn/ui (Radix UI) |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Tables | TanStack Table v8 |
| Dates | date-fns |
| Uploads | react-dropzone |
| State | Zustand (minimal — prefer server components) |
| BaaS | Supabase (PostgreSQL, Auth, Storage) |
| API layer | Next.js Server Actions + Route Handlers |
| Hosting | Vercel + Supabase Cloud |
| PDF export | `@react-pdf/renderer` or `pdfkit` |
| Excel export | `xlsx` |

---

## Architecture

### Multi-tenancy

Every table has a `tenant_id` column. A user belongs to exactly one tenant (construtora). Data isolation is enforced at the database level via Row Level Security — not in application code.

RLS pattern for all tables:

```sql
ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant_isolation_select" ON table_name FOR SELECT
USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "tenant_insert" ON table_name FOR INSERT
WITH CHECK (
  tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid())
  AND (SELECT role FROM profiles WHERE id = auth.uid()) IN ('admin', 'engineer')
);
```

Adjust allowed roles per operation based on `prd.md` section 2.1.

### User roles

| Role | Capabilities |
|------|-------------|
| `admin` | Full access — all projects, finances, users |
| `engineer` | Create/edit budgets, schedules, diary |
| `foreman` | Log progress, material usage, labor time |
| `client` | Read-only access to assigned project via portal |

### Server Actions pattern

All mutations use Server Actions (`'use server'`). Route Handlers are only for webhooks or external API endpoints.

```typescript
'use server'
export async function createProject(formData: FormData) {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const parsed = projectSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten() }

  const { data: profile } = await supabase
    .from('profiles').select('tenant_id, role').eq('id', user.id).single()

  if (!profile || !['admin', 'engineer'].includes(profile.role))
    return { error: 'Sem permissão' }

  const { error } = await supabase.from('projects').insert({
    ...parsed.data,
    tenant_id: profile.tenant_id,
    created_by: user.id,
  })

  if (error) return { error: error.message }
  revalidatePath('/projects')
  return { success: true }
}
```

### Data flow

```
Client component → Form (React Hook Form + Zod)
  → Server Action (lib/actions/*)
  → Supabase server client
  → PostgreSQL with RLS enforcement
  → revalidatePath → re-render
```

---

## Folder Structure

```
src/
├── app/
│   ├── (auth)/login, register, invite/[token]
│   ├── (dashboard)/
│   │   ├── layout.tsx              # sidebar + header + auth guard
│   │   ├── page.tsx                # home: active projects + alerts
│   │   ├── projects/[id]/          # tabs: budget, schedule, financial,
│   │   │                           #       team, materials, diary, photos
│   │   ├── clients/, employees/, suppliers/, materials/
│   │   ├── reports/
│   │   └── settings/users, categories
│   └── portal/[projectId]/page.tsx # public read-only client portal
├── components/
│   ├── ui/                         # shadcn/ui components
│   ├── layout/Sidebar, Header, ProjectTabs
│   ├── projects/, budget/, financial/, schedule/, team/, materials/
│   └── shared/DataTable, FileUpload, CurrencyInput, DatePicker
├── lib/
│   ├── supabase/client.ts, server.ts, middleware.ts
│   ├── actions/projects, budget, financial, schedule, team, materials
│   ├── validations/                # Zod schemas
│   └── utils.ts
├── hooks/useProject, useTenant, useUser
└── types/database.ts (generated), app.ts (domain types)

supabase/migrations/                # SQL migrations in dependency order
```

---

## Database Entity Hierarchy

```
tenants
  ├── profiles (users)
  ├── clients
  │   └── projects
  │       ├── budget_phases → budget_items (3-level: phase → item)
  │       ├── schedule_stages (with depends_on self-reference)
  │       ├── financial_entries (expense/income; auto_generated flag)
  │       ├── receivables (client payment installments)
  │       ├── material_purchases → material_purchase_items
  │       ├── material_usages
  │       ├── daily_logs → project_photos
  │       └── project_documents
  ├── employees → time_entries
  ├── suppliers
  └── materials
```

Key schema decisions:
- `budget_items.total_cost` and `material_purchase_items.total_cost` are `GENERATED ALWAYS AS (quantity * unit_cost) STORED`
- `financial_entries.auto_generated = true` marks entries created automatically from labor/material modules
- `financial_entries.source_ref` links back to the originating `time_entry` or `material_purchase`
- `daily_logs` has `UNIQUE (project_id, date)` — one log per project per day
- Monetary values stored as `NUMERIC(14,2)` (BRL, not cents)

---

## Code Conventions

- **No `any`** — use types from `src/types/database.ts` (generated by Supabase CLI)
- **Money:** stored as `NUMERIC(14,2)` BRL in DB; format for display with `Intl.NumberFormat`
- **Dates:** ISO `YYYY-MM-DD` in DB; `date-fns` for all formatting
- **Naming:** tables `snake_case`, components `PascalCase`, functions `camelCase`, routes `kebab-case`
- **File size limit:** 10MB per upload to Supabase Storage
- **Pagination:** mandatory for lists > 50 items
- **Service role key:** server-side only — never import in client components

---

## Modules & Auto-posting Rules

| Module | Auto-posts to |
|--------|--------------|
| Time entries (labor) | `financial_entries` as expense, category "Mão de obra" |
| Material purchases | `financial_entries` as expense, category "Materiais" |

Both set `auto_generated = true` and populate `source_ref` on the financial entry.

---

## Out of Scope for MVP

Do not implement: ERP integrations, NF-e emission, native mobile apps, digital contract signing, Open Finance, supplier bidding, equipment/fleet management, quality management (PBQP-H/ISO), or materials marketplace.

---

## Suggested Implementation Order

1. Next.js setup + Supabase client/server/middleware + Tailwind + shadcn/ui
2. All SQL migrations (in dependency order) + RLS policies
3. Auth: login, register (creates tenant), invite flow, route protection middleware
4. Base layout: Sidebar, Header, ProjectTabs
5. Projects module (CRUD + project dashboard)
6. Clients module
7. Budget module (3-level hierarchy, realizado vs. orçado comparison)
8. Schedule module (stages, dependencies, Gantt visualization)
9. Financial module (entries, cash flow, receivables, DRE)
10. Team module (employees, time entries → auto-post to financial)
11. Materials module (catalog, purchases, consumption → auto-post to financial)
12. Daily Log module (diary entries, photos, PDF export)
13. Client portal (public page, token-based access)
14. Reports and exports (PDF/Excel per module)
15. Main dashboard (consolidated KPIs, alerts)
