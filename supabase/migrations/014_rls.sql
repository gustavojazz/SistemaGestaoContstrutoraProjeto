-- ============================================================
-- RLS — Políticas de segurança por tenant
-- ============================================================

-- Função auxiliar para obter o tenant_id do usuário autenticado
CREATE OR REPLACE FUNCTION get_user_tenant_id()
RETURNS UUID AS $$
  SELECT tenant_id FROM profiles WHERE id = auth.uid()
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- Função auxiliar para obter o role do usuário autenticado
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM profiles WHERE id = auth.uid()
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- ============================================================
-- tenants
-- ============================================================
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenants_select" ON tenants FOR SELECT
USING (id = get_user_tenant_id());

-- ============================================================
-- profiles
-- ============================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select" ON profiles FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
USING (id = auth.uid());

-- ============================================================
-- invite_tokens
-- ============================================================
ALTER TABLE invite_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "invite_tokens_select" ON invite_tokens FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "invite_tokens_insert" ON invite_tokens FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() = 'admin'
);

-- ============================================================
-- clients
-- ============================================================
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "clients_select" ON clients FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "clients_insert" ON clients FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "clients_update" ON clients FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "clients_delete" ON clients FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() = 'admin'
);

-- ============================================================
-- suppliers
-- ============================================================
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "suppliers_select" ON suppliers FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "suppliers_insert" ON suppliers FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "suppliers_update" ON suppliers FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "suppliers_delete" ON suppliers FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() = 'admin'
);

-- ============================================================
-- employees
-- ============================================================
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "employees_select" ON employees FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "employees_insert" ON employees FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "employees_update" ON employees FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "employees_delete" ON employees FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() = 'admin'
);

-- ============================================================
-- materials
-- ============================================================
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "materials_select" ON materials FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "materials_insert" ON materials FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "materials_update" ON materials FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "materials_delete" ON materials FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() = 'admin'
);

-- ============================================================
-- projects
-- ============================================================
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "projects_select" ON projects FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "projects_insert" ON projects FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "projects_update" ON projects FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "projects_delete" ON projects FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() = 'admin'
);

-- ============================================================
-- budget_phases
-- ============================================================
ALTER TABLE budget_phases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "budget_phases_select" ON budget_phases FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "budget_phases_insert" ON budget_phases FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "budget_phases_update" ON budget_phases FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "budget_phases_delete" ON budget_phases FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

-- ============================================================
-- budget_items
-- ============================================================
ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "budget_items_select" ON budget_items FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "budget_items_insert" ON budget_items FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "budget_items_update" ON budget_items FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "budget_items_delete" ON budget_items FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

-- ============================================================
-- schedule_stages
-- ============================================================
ALTER TABLE schedule_stages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "schedule_stages_select" ON schedule_stages FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "schedule_stages_insert" ON schedule_stages FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "schedule_stages_update" ON schedule_stages FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer', 'foreman')
);

CREATE POLICY "schedule_stages_delete" ON schedule_stages FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

-- ============================================================
-- financial_entries
-- ============================================================
ALTER TABLE financial_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "financial_entries_select" ON financial_entries FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "financial_entries_insert" ON financial_entries FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "financial_entries_update" ON financial_entries FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "financial_entries_delete" ON financial_entries FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() = 'admin'
);

-- ============================================================
-- receivables
-- ============================================================
ALTER TABLE receivables ENABLE ROW LEVEL SECURITY;

CREATE POLICY "receivables_select" ON receivables FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "receivables_insert" ON receivables FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "receivables_update" ON receivables FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "receivables_delete" ON receivables FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() = 'admin'
);

-- ============================================================
-- time_entries
-- ============================================================
ALTER TABLE time_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "time_entries_select" ON time_entries FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "time_entries_insert" ON time_entries FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer', 'foreman')
);

CREATE POLICY "time_entries_update" ON time_entries FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer', 'foreman')
);

CREATE POLICY "time_entries_delete" ON time_entries FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

-- ============================================================
-- material_purchases
-- ============================================================
ALTER TABLE material_purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "material_purchases_select" ON material_purchases FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "material_purchases_insert" ON material_purchases FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer', 'foreman')
);

CREATE POLICY "material_purchases_update" ON material_purchases FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "material_purchases_delete" ON material_purchases FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() = 'admin'
);

-- ============================================================
-- material_purchase_items
-- ============================================================
ALTER TABLE material_purchase_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "material_purchase_items_select" ON material_purchase_items FOR SELECT
USING (
  purchase_id IN (
    SELECT id FROM material_purchases WHERE tenant_id = get_user_tenant_id()
  )
);

CREATE POLICY "material_purchase_items_insert" ON material_purchase_items FOR INSERT
WITH CHECK (
  purchase_id IN (
    SELECT id FROM material_purchases WHERE tenant_id = get_user_tenant_id()
  )
  AND get_user_role() IN ('admin', 'engineer', 'foreman')
);

CREATE POLICY "material_purchase_items_update" ON material_purchase_items FOR UPDATE
USING (
  purchase_id IN (
    SELECT id FROM material_purchases WHERE tenant_id = get_user_tenant_id()
  )
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "material_purchase_items_delete" ON material_purchase_items FOR DELETE
USING (
  purchase_id IN (
    SELECT id FROM material_purchases WHERE tenant_id = get_user_tenant_id()
  )
  AND get_user_role() = 'admin'
);

-- ============================================================
-- material_usages
-- ============================================================
ALTER TABLE material_usages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "material_usages_select" ON material_usages FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "material_usages_insert" ON material_usages FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer', 'foreman')
);

CREATE POLICY "material_usages_update" ON material_usages FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer', 'foreman')
);

CREATE POLICY "material_usages_delete" ON material_usages FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

-- ============================================================
-- daily_logs
-- ============================================================
ALTER TABLE daily_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "daily_logs_select" ON daily_logs FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "daily_logs_insert" ON daily_logs FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer', 'foreman')
);

CREATE POLICY "daily_logs_update" ON daily_logs FOR UPDATE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer', 'foreman')
);

CREATE POLICY "daily_logs_delete" ON daily_logs FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

-- ============================================================
-- project_photos
-- ============================================================
ALTER TABLE project_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "project_photos_select" ON project_photos FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "project_photos_insert" ON project_photos FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer', 'foreman')
);

CREATE POLICY "project_photos_delete" ON project_photos FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

-- ============================================================
-- project_documents
-- ============================================================
ALTER TABLE project_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "project_documents_select" ON project_documents FOR SELECT
USING (tenant_id = get_user_tenant_id());

CREATE POLICY "project_documents_insert" ON project_documents FOR INSERT
WITH CHECK (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);

CREATE POLICY "project_documents_delete" ON project_documents FOR DELETE
USING (
  tenant_id = get_user_tenant_id()
  AND get_user_role() IN ('admin', 'engineer')
);
