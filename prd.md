# PRD — Sistema de Gestão para Construtoras e Pequenas Obras

**Versão:** 1.0  
**Data:** 2026-05-19  
**Destinatário:** Claude Code (geração automatizada do projeto)

---

## 1. Visão Geral do Produto

### 1.1 Problema

Construtoras de pequeno e médio porte e profissionais autônomos (engenheiros, arquitetos) gerenciam obras com planilhas Excel dispersas, cadernos físicos e comunicação informal por WhatsApp. Isso gera:

- Perda de controle financeiro: extrapolação de orçamento sem visibilidade antecipada
- Cronogramas desrespeitados sem rastreabilidade das causas
- Falta de transparência para o cliente sobre o andamento real da obra
- Dificuldade de controlar compra de materiais, gerando desperdício e retrabalho
- Nenhum histórico consolidado para obras futuras

### 1.2 Solução

Plataforma web SaaS multi-tenant para gestão integrada de obras: orçamento, financeiro, cronograma, equipe, materiais e relacionamento com cliente — tudo em um único sistema acessível via browser e mobile.

### 1.3 Proposta de Valor

| Para | Benefício principal |
|------|---------------------|
| Gestor/dono | Visão financeira consolidada de todas as obras em tempo real |
| Engenheiro/arquiteto | Cronograma e orçamento integrados, alertas de desvio |
| Mestre de obra | Registro simples de diário de obra e apontamento de horas |
| Cliente final | Portal de acompanhamento com fotos, % de conclusão e extratos financeiros |

---

## 2. Personas e Perfis de Acesso

### 2.1 Perfis (Roles)

| Role | Acesso | Descrição |
|------|--------|-----------|
| `admin` | Total | Dono/sócio da construtora. Vê todas as obras, finanças, usuários |
| `engineer` | Obra gerenciada | Engenheiro ou arquiteto responsável. Cria/edita orçamento, cronograma, diário |
| `foreman` | Obra atribuída | Mestre de obra. Registra progresso diário, materiais usados, horas da equipe |
| `client` | Somente leitura | Cliente final. Vê painel público da obra: fotos, etapas, financeiro simplificado |

### 2.2 Multi-tenancy

Cada construtora é um **tenant** isolado. Um usuário pertence a exatamente um tenant. Clientes são vinculados a obras específicas do tenant, não ao tenant inteiro.

---

## 3. Módulos do MVP

### Módulo 1 — Obras (Projects)

Entidade central do sistema. Todos os outros módulos são filhos de uma obra.

**Funcionalidades:**
- Criar, editar e arquivar obras
- Dados básicos: nome, endereço, cliente vinculado, data início, data prevista de término, tipo (residencial/comercial/reforma)
- Status automático: Orçamento → Em andamento → Concluída → Arquivada
- Dashboard individual por obra com cards: % físico, % financeiro consumido, saldo atual, próximos vencimentos
- Upload de documentos (contratos, projetos, ART) via Supabase Storage
- Galeria de fotos do progresso da obra

### Módulo 2 — Orçamento

**Funcionalidades:**
- Estrutura em 3 níveis: Fase (ex: Fundação) → Etapa (ex: Escavação) → Item (ex: Serviço de escavação manual)
- Cada item: descrição, unidade, quantidade, custo unitário, custo total calculado
- Importação via CSV com template disponível para download
- Comparativo orçado vs. realizado em tempo real
- Alerta automático quando custo realizado atingir 80% e 100% do orçado por fase
- Exportação do orçamento em PDF formatado

### Módulo 3 — Financeiro

**Funcionalidades:**

**Contas a Pagar (despesas):**
- Lançamento manual de despesas com: data, fornecedor, categoria, valor, forma de pagamento, obra vinculada, etapa vinculada (opcional), comprovante anexo
- Agendamento de pagamentos recorrentes
- Status: Pendente / Pago / Cancelado
- Filtros por período, categoria, status, obra

**Contas a Receber (receitas):**
- Cronograma de medições/parcelas vinculado ao contrato com o cliente
- Cada parcela: descrição, valor, data prevista, data recebida, comprovante
- Alerta de parcelas vencidas e a vencer nos próximos 7 dias

**Fluxo de Caixa:**
- Visão mensal: entradas, saídas, saldo do período, saldo acumulado
- Gráfico de barras (entradas vs. saídas) e linha (saldo acumulado)
- Projeção dos próximos 3 meses com base em compromissos lançados

**DRE Simplificado por Obra:**
- Receita bruta, descontos, custo direto (materiais + mão de obra), margem bruta, despesas indiretas, resultado

**Categorias de despesa padrão (editáveis pelo admin):**
Mão de obra, Materiais, Equipamentos, Serviços terceirizados, Taxas e impostos, Transporte, Outros

### Módulo 4 — Cronograma

**Funcionalidades:**
- Criação de etapas da obra com: nome, data início prevista, data fim prevista, responsável, % de conclusão manual
- Dependência entre etapas (etapa B começa após etapa A)
- Visualização em Gantt horizontal (biblioteca Recharts ou similar, sem dependências pagas)
- Atualização de progresso: `foreman` e `engineer` podem registrar % de conclusão diária
- Desvio de prazo: destaque visual em etapas atrasadas (data prevista < hoje e % < 100)
- % físico geral da obra = média ponderada das etapas por peso configurável

### Módulo 5 — Equipe e Mão de Obra

**Funcionalidades:**
- Cadastro de funcionários/prestadores: nome, função, CPF/CNPJ, tipo (CLT/autônomo/empreiteiro), valor/dia ou valor/hora
- Apontamento diário de presença: data, funcionário, obra, horas trabalhadas ou diária inteira
- Cálculo automático de custo de mão de obra por obra e por período
- Relatório de folha simplificada mensal por obra
- Lançamento automático do custo de mão de obra no módulo financeiro como despesa

### Módulo 6 — Materiais e Compras

**Funcionalidades:**
- Registro de compras de materiais: data, fornecedor, material, quantidade, unidade, valor unitário, valor total, nota fiscal (anexo)
- Vinculação a etapa do cronograma
- Controle de estoque por obra: saldo atual por material (entradas via compras, saídas via apontamento do mestre)
- Apontamento de uso/consumo de material em campo
- Alerta de estoque mínimo configurável por material
- Lançamento automático do custo de material no módulo financeiro

### Módulo 7 — Clientes e Contratos

**Funcionalidades:**
- Cadastro de clientes: nome completo/razão social, CPF/CNPJ, e-mail, telefone, endereço
- Histórico de obras por cliente
- Registro de contrato: tipo (empreitada/administração), valor total, data assinatura, arquivo PDF do contrato
- Portal do cliente: acesso via link/login separado para o cliente ver a obra em modo somente leitura

**Portal do Cliente (visão pública da obra):**
- % de conclusão física da obra
- Galeria de fotos com data
- Etapas concluídas e em andamento
- Resumo financeiro: valor contratado, valor recebido, saldo a receber
- Histórico de parcelas pagas

### Módulo 8 — Diário de Obra

**Funcionalidades:**
- Registro diário por obra: data, autor, condições climáticas, atividades realizadas, problemas encontrados, fotos do dia
- Listagem cronológica com filtro por período
- Exportação em PDF do diário completo ou por período
- Visível para todos os perfis da obra (somente leitura para cliente)

---

## 4. Requisitos Não-Funcionais

| Requisito | Especificação |
|-----------|---------------|
| Autenticação | Supabase Auth com e-mail/senha. Convite por e-mail para novos usuários do tenant |
| Autorização | Row Level Security (RLS) no Supabase por tenant_id. Roles verificados no backend |
| Responsividade | Mobile-first. Mestre de obra usará no celular em campo |
| Performance | Páginas com dados tabulares devem carregar em < 2s. Paginação obrigatória em listas > 50 itens |
| Storage | Supabase Storage para documentos e fotos. Limite de 10MB por arquivo |
| Multi-tenancy | Isolamento completo de dados por tenant via RLS. Zero vazamento entre tenants |
| Exportação | PDF gerado server-side (biblioteca `pdfkit` ou `@react-pdf/renderer`). Excel via `xlsx` |
| Auditoria | Log de ações críticas: exclusão de lançamentos financeiros, alteração de orçamento |

---

## 5. Stack Técnica

### 5.1 Frontend

| Camada | Tecnologia |
|--------|-----------|
| Framework | Next.js 14+ (App Router) |
| Linguagem | TypeScript |
| Estilização | Tailwind CSS |
| Componentes UI | shadcn/ui (baseado em Radix UI) |
| Formulários | React Hook Form + Zod |
| Gráficos | Recharts |
| Tabelas | TanStack Table v8 |
| Datas | date-fns |
| Upload | react-dropzone |
| Estado global | Zustand (mínimo necessário, preferir server components) |

### 5.2 Backend / BaaS

| Camada | Tecnologia |
|--------|-----------|
| BaaS | Supabase |
| Banco | PostgreSQL (via Supabase) |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| API | Next.js Server Actions + Route Handlers |
| ORM | Supabase JS Client (`@supabase/supabase-js`) |
| RLS | Políticas RLS no Supabase por tenant |

### 5.3 Infraestrutura

| Camada | Tecnologia |
|--------|-----------|
| Hosting | Vercel (frontend + server actions) |
| Banco/Auth/Storage | Supabase Cloud (free tier para MVP) |
| CI/CD | GitHub Actions (lint + type-check + build) |
| Variáveis de ambiente | `.env.local` + Vercel Environment Variables |

---

## 6. Modelo de Dados

### 6.1 Diagrama de Entidades (principais)

```
tenants
  ├── users (profiles)
  ├── clients
  │     └── projects (obras)
  │           ├── budget_phases
  │           │     └── budget_items
  │           ├── schedule_stages
  │           ├── financial_entries (despesas/receitas)
  │           ├── receivables (parcelas do cliente)
  │           ├── daily_logs (diário de obra)
  │           ├── project_photos
  │           └── project_documents
  ├── employees
  │     └── time_entries (apontamentos)
  ├── suppliers
  └── materials
        └── material_purchases (compras)
              └── material_usages (consumo)
```

### 6.2 Tabelas SQL

```sql
-- Tenants (construtoras)
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  cnpj TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Perfis de usuário (estende auth.users do Supabase)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'engineer', 'foreman', 'client')),
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Clientes da construtora
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name TEXT NOT NULL,
  document TEXT, -- CPF ou CNPJ
  email TEXT,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Obras
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  client_id UUID REFERENCES clients(id),
  name TEXT NOT NULL,
  address TEXT,
  type TEXT CHECK (type IN ('residential', 'commercial', 'renovation', 'other')),
  status TEXT NOT NULL DEFAULT 'budget' CHECK (status IN ('budget', 'in_progress', 'completed', 'archived')),
  start_date DATE,
  end_date_planned DATE,
  end_date_actual DATE,
  total_budget NUMERIC(14,2),
  contract_value NUMERIC(14,2),
  description TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Fases do orçamento
CREATE TABLE budget_phases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  weight NUMERIC(5,2) DEFAULT 1 -- peso para cálculo do % físico
);

-- Itens do orçamento
CREATE TABLE budget_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phase_id UUID NOT NULL REFERENCES budget_phases(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  description TEXT NOT NULL,
  unit TEXT NOT NULL,
  quantity NUMERIC(12,3) NOT NULL DEFAULT 1,
  unit_cost NUMERIC(14,2) NOT NULL DEFAULT 0,
  total_cost NUMERIC(14,2) GENERATED ALWAYS AS (quantity * unit_cost) STORED
);

-- Etapas do cronograma
CREATE TABLE schedule_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  budget_phase_id UUID REFERENCES budget_phases(id),
  name TEXT NOT NULL,
  start_date_planned DATE,
  end_date_planned DATE,
  start_date_actual DATE,
  end_date_actual DATE,
  completion_pct NUMERIC(5,2) DEFAULT 0 CHECK (completion_pct BETWEEN 0 AND 100),
  responsible_id UUID REFERENCES profiles(id),
  order_index INTEGER DEFAULT 0,
  depends_on UUID REFERENCES schedule_stages(id)
);

-- Lançamentos financeiros (despesas e receitas internas)
CREATE TABLE financial_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  type TEXT NOT NULL CHECK (type IN ('expense', 'income')),
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  date DATE NOT NULL,
  due_date DATE,
  paid_at DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  payment_method TEXT,
  supplier_id UUID REFERENCES suppliers(id),
  schedule_stage_id UUID REFERENCES schedule_stages(id),
  receipt_url TEXT, -- Supabase Storage path
  auto_generated BOOLEAN DEFAULT false, -- lançado por material/mão de obra
  source_ref UUID, -- ID da compra ou apontamento de origem
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Parcelas a receber do cliente
CREATE TABLE receivables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  description TEXT NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  due_date DATE NOT NULL,
  received_at DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'received', 'overdue', 'cancelled')),
  receipt_url TEXT
);

-- Fornecedores
CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name TEXT NOT NULL,
  document TEXT,
  email TEXT,
  phone TEXT,
  type TEXT CHECK (type IN ('material', 'service', 'both'))
);

-- Funcionários / prestadores
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name TEXT NOT NULL,
  document TEXT,
  role TEXT,
  employment_type TEXT CHECK (employment_type IN ('clt', 'autonomous', 'contractor')),
  daily_rate NUMERIC(10,2),
  hourly_rate NUMERIC(10,2),
  active BOOLEAN DEFAULT true
);

-- Apontamentos de mão de obra
CREATE TABLE time_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  project_id UUID NOT NULL REFERENCES projects(id),
  employee_id UUID NOT NULL REFERENCES employees(id),
  date DATE NOT NULL,
  hours NUMERIC(5,2),
  full_day BOOLEAN DEFAULT true,
  cost NUMERIC(10,2), -- calculado no insert
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Materiais (catálogo por tenant)
CREATE TABLE materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name TEXT NOT NULL,
  unit TEXT NOT NULL,
  category TEXT,
  min_stock NUMERIC(12,3) DEFAULT 0
);

-- Compras de materiais
CREATE TABLE material_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  project_id UUID NOT NULL REFERENCES projects(id),
  supplier_id UUID REFERENCES suppliers(id),
  schedule_stage_id UUID REFERENCES schedule_stages(id),
  purchase_date DATE NOT NULL,
  invoice_number TEXT,
  invoice_url TEXT,
  total_amount NUMERIC(14,2),
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Itens das compras
CREATE TABLE material_purchase_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id UUID NOT NULL REFERENCES material_purchases(id) ON DELETE CASCADE,
  material_id UUID NOT NULL REFERENCES materials(id),
  quantity NUMERIC(12,3) NOT NULL,
  unit_cost NUMERIC(14,2) NOT NULL,
  total_cost NUMERIC(14,2) GENERATED ALWAYS AS (quantity * unit_cost) STORED
);

-- Consumo de materiais em campo
CREATE TABLE material_usages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  project_id UUID NOT NULL REFERENCES projects(id),
  material_id UUID NOT NULL REFERENCES materials(id),
  schedule_stage_id UUID REFERENCES schedule_stages(id),
  quantity NUMERIC(12,3) NOT NULL,
  date DATE NOT NULL,
  notes TEXT,
  created_by UUID REFERENCES profiles(id)
);

-- Diário de obra
CREATE TABLE daily_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  date DATE NOT NULL,
  weather TEXT CHECK (weather IN ('sunny', 'cloudy', 'rainy', 'stopped')),
  activities TEXT,
  issues TEXT,
  notes TEXT,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (project_id, date)
);

-- Fotos (obras e diário)
CREATE TABLE project_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  daily_log_id UUID REFERENCES daily_logs(id),
  schedule_stage_id UUID REFERENCES schedule_stages(id),
  storage_path TEXT NOT NULL,
  caption TEXT,
  taken_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES profiles(id)
);
```

---

## 7. Arquitetura da Aplicação

### 7.1 Estrutura de Pastas (Next.js App Router)

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── invite/[token]/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx              -- sidebar + header + auth guard
│   │   ├── page.tsx                -- home: lista de obras ativas
│   │   ├── projects/
│   │   │   ├── page.tsx            -- listagem de obras
│   │   │   ├── new/page.tsx
│   │   │   └── [id]/
│   │   │       ├── layout.tsx      -- tabs da obra
│   │   │       ├── page.tsx        -- dashboard da obra
│   │   │       ├── budget/page.tsx
│   │   │       ├── schedule/page.tsx
│   │   │       ├── financial/page.tsx
│   │   │       ├── team/page.tsx
│   │   │       ├── materials/page.tsx
│   │   │       ├── diary/page.tsx
│   │   │       └── photos/page.tsx
│   │   ├── clients/
│   │   │   ├── page.tsx
│   │   │   ├── new/page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── employees/page.tsx
│   │   ├── suppliers/page.tsx
│   │   ├── materials/page.tsx
│   │   ├── reports/page.tsx
│   │   └── settings/
│   │       ├── page.tsx            -- perfil da empresa
│   │       ├── users/page.tsx      -- gerenciar usuários do tenant
│   │       └── categories/page.tsx -- categorias financeiras
│   └── portal/
│       └── [projectId]/page.tsx    -- portal público do cliente
├── components/
│   ├── ui/                         -- shadcn/ui components
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── ProjectTabs.tsx
│   ├── projects/
│   ├── budget/
│   ├── financial/
│   ├── schedule/
│   ├── team/
│   ├── materials/
│   └── shared/
│       ├── DataTable.tsx
│       ├── FileUpload.tsx
│       ├── CurrencyInput.tsx
│       └── DatePicker.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts               -- createBrowserClient
│   │   ├── server.ts               -- createServerClient
│   │   └── middleware.ts
│   ├── actions/                    -- Server Actions por módulo
│   │   ├── projects.ts
│   │   ├── budget.ts
│   │   ├── financial.ts
│   │   ├── schedule.ts
│   │   ├── team.ts
│   │   └── materials.ts
│   ├── validations/                -- Zod schemas
│   └── utils.ts
├── hooks/
│   ├── useProject.ts
│   ├── useTenant.ts
│   └── useUser.ts
└── types/
    ├── database.ts                 -- tipos gerados pelo Supabase CLI
    └── app.ts                      -- tipos de domínio da aplicação
```

### 7.2 Row Level Security (RLS) — Políticas Padrão

Todas as tabelas devem ter RLS habilitado. Padrão para tabelas com `tenant_id`:

```sql
-- Habilitar RLS em todas as tabelas
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Política de leitura: usuário só vê dados do próprio tenant
CREATE POLICY "tenant_isolation_select"
ON projects FOR SELECT
USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- Política de escrita: somente admin e engineer criam obras
CREATE POLICY "project_insert"
ON projects FOR INSERT
WITH CHECK (
  tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid())
  AND (SELECT role FROM profiles WHERE id = auth.uid()) IN ('admin', 'engineer')
);
```

Replicar padrão para todas as tabelas, ajustando roles permitidos por operação conforme seção 2.1.

### 7.3 Server Actions — Padrão de Implementação

```typescript
// lib/actions/projects.ts
'use server'

import { createServerClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { projectSchema } from '@/lib/validations'

export async function createProject(formData: FormData) {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const parsed = projectSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.flatten() }

  const { data: profile } = await supabase
    .from('profiles')
    .select('tenant_id, role')
    .eq('id', user.id)
    .single()

  if (!profile || !['admin', 'engineer'].includes(profile.role)) {
    return { error: 'Sem permissão' }
  }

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

---

## 8. Telas e Fluxos Principais

### 8.1 Fluxo de Onboarding

1. Usuário acessa `/register` → cria conta + tenant (nome da empresa, CNPJ)
2. Supabase Auth cria o usuário → trigger SQL cria perfil com `role = 'admin'`
3. Admin convida usuários via `/settings/users` → e-mail com link de convite
4. Convidado acessa `/invite/[token]` → define senha → perfil criado com role atribuído

### 8.2 Dashboard Principal (`/`)

- Cards de resumo: obras ativas, obras atrasadas, total a receber (30 dias), total a pagar (30 dias)
- Lista de obras ativas com status, % conclusão, próximo vencimento
- Alertas de urgência: parcelas vencidas, etapas atrasadas, orçamentos estourados

### 8.3 Dashboard da Obra (`/projects/[id]`)

- Card financeiro: orçado vs. realizado, saldo, % gasto
- Card físico: % de conclusão, etapas no prazo vs. atrasadas
- Próximos vencimentos (7 dias)
- Últimas entradas do diário
- Acesso rápido a todos os módulos via tabs

### 8.4 Portal do Cliente (`/portal/[projectId]`)

- Acesso via link enviado por e-mail (sem necessidade de conta)
- Token de acesso público gerado por obra, com expiração opcional
- Exibe: % conclusão, galeria de fotos, etapas, resumo financeiro do contrato

---

## 9. Relatórios e Exportações

| Relatório | Formato | Módulo |
|-----------|---------|--------|
| Orçamento completo da obra | PDF | Orçamento |
| Fluxo de caixa por período | PDF / Excel | Financeiro |
| DRE por obra | PDF | Financeiro |
| Folha de mão de obra mensal | PDF / Excel | Equipe |
| Compras de materiais por período | Excel | Materiais |
| Diário de obra completo | PDF | Diário |
| Resumo executivo da obra | PDF | Dashboard |

---

## 10. Fora do Escopo do MVP

Os seguintes itens **não** fazem parte do MVP e devem ser ignorados pelo Claude Code neste momento:

- Integração com ERP ou softwares contábeis externos
- Emissão de NF-e / DANFE
- App mobile nativo (iOS/Android)
- Assinatura digital de contratos
- Integração com bancos (Open Finance)
- Sistema de licitações/cotações entre fornecedores
- Gestão de equipamentos/frota
- Módulo de qualidade (PBQP-H / ISO)
- Marketplace de insumos

---

## 11. Critérios de Aceite do MVP

Para o MVP ser considerado concluído, os seguintes cenários devem funcionar de ponta a ponta:

1. **Admin** cria uma obra, vincula um cliente, define orçamento por fases e itens
2. **Engineer** cria o cronograma com etapas e dependências, visualiza Gantt
3. **Foreman** registra entrada no diário, aponta horas de 3 funcionários e registra consumo de material
4. Sistema lança automaticamente as despesas de mão de obra e material no financeiro
5. **Admin** visualiza fluxo de caixa do mês com entradas e saídas consolidadas
6. **Admin** envia link do portal para o cliente
7. **Cliente** acessa o portal, vê % de conclusão, fotos e resumo financeiro
8. **Admin** exporta o orçamento em PDF e o fluxo de caixa em Excel

---

## 12. Guia de Implementação para o Claude Code

### Ordem de implementação sugerida

1. **Setup inicial:** configurar projeto Next.js 14, instalar dependências, configurar Supabase (client, server, middleware), configurar Tailwind e shadcn/ui
2. **Banco de dados:** criar todas as migrations SQL na ordem de dependência. Habilitar RLS em todas as tabelas. Criar políticas de segurança
3. **Auth:** implementar login, registro com criação de tenant, sistema de convites, middleware de proteção de rotas
4. **Layout base:** Sidebar com navegação, Header com usuário logado, sistema de tabs por obra
5. **Módulo Obras:** CRUD completo, dashboard da obra
6. **Módulo Clientes:** CRUD, vinculação com obras
7. **Módulo Orçamento:** estrutura em 3 níveis, comparativo realizado vs. orçado
8. **Módulo Cronograma:** etapas, Gantt, atualização de % por etapa
9. **Módulo Financeiro:** lançamentos, fluxo de caixa, parcelas a receber
10. **Módulo Equipe:** cadastro de funcionários, apontamentos, integração com financeiro
11. **Módulo Materiais:** catálogo, compras, consumo, integração com financeiro
12. **Módulo Diário:** registro diário, fotos, exportação PDF
13. **Portal do Cliente:** página pública, geração de link
14. **Relatórios e exportações:** PDF e Excel para cada módulo
15. **Dashboard principal:** cards consolidados, alertas

### Variáveis de ambiente necessárias

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=       # somente server-side
NEXT_PUBLIC_APP_URL=             # URL base para links de convite e portal
```

### Convenções de código

- TypeScript strict mode habilitado
- Sem `any` — usar tipos gerados pelo Supabase CLI (`supabase gen types typescript`)
- Server Actions para todas as mutações; Route Handlers apenas para webhooks ou endpoints externos
- Validação com Zod antes de qualquer operação de banco
- Todos os valores monetários em `number` (centavos internamente, formatados como BRL no display)
- Datas sempre em formato ISO (`YYYY-MM-DD`) no banco; `date-fns` para formatação no front
- Nomenclatura: tabelas em `snake_case`, componentes em `PascalCase`, funções em `camelCase`
