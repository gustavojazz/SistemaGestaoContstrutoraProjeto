-- ============================================================
-- Trigger: criar profile com role='admin' ao registrar
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_tenant_id UUID;
BEGIN
  v_tenant_id := (NEW.raw_user_meta_data->>'tenant_id')::UUID;

  -- Apenas criar profile se tenant_id for fornecido (registro via convite não usa este trigger)
  IF v_tenant_id IS NOT NULL THEN
    INSERT INTO profiles (id, tenant_id, name, role)
    VALUES (
      NEW.id,
      v_tenant_id,
      COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
      'admin'
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- Trigger: lançar custo de MO no financeiro automaticamente
-- ============================================================
CREATE OR REPLACE FUNCTION auto_post_labor_cost()
RETURNS TRIGGER AS $$
DECLARE
  v_project_tenant_id UUID;
BEGIN
  SELECT tenant_id INTO v_project_tenant_id FROM projects WHERE id = NEW.project_id;

  IF NEW.cost IS NOT NULL AND NEW.cost > 0 THEN
    INSERT INTO financial_entries (
      project_id, tenant_id, type, category, description,
      amount, date, status, auto_generated, source_ref, created_by
    )
    SELECT
      NEW.project_id,
      v_project_tenant_id,
      'expense',
      'Mão de obra',
      'Apontamento: ' || e.name || ' — ' || NEW.date::TEXT,
      NEW.cost,
      NEW.date,
      'pending',
      true,
      NEW.id,
      NEW.created_by
    FROM employees e WHERE e.id = NEW.employee_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER time_entry_auto_post
  AFTER INSERT ON time_entries
  FOR EACH ROW EXECUTE FUNCTION auto_post_labor_cost();

-- ============================================================
-- Trigger: lançar custo de compra de material no financeiro
-- ============================================================
CREATE OR REPLACE FUNCTION auto_post_material_cost()
RETURNS TRIGGER AS $$
DECLARE
  v_tenant_id UUID;
  v_total NUMERIC(14,2);
  v_supplier_name TEXT;
BEGIN
  SELECT tenant_id INTO v_tenant_id FROM projects WHERE id = NEW.project_id;

  SELECT COALESCE(SUM(total_cost), 0) INTO v_total
  FROM material_purchase_items WHERE purchase_id = NEW.id;

  SELECT name INTO v_supplier_name FROM suppliers WHERE id = NEW.supplier_id;

  IF v_total > 0 THEN
    INSERT INTO financial_entries (
      project_id, tenant_id, type, category, description,
      amount, date, supplier_id, status, auto_generated, source_ref, created_by
    ) VALUES (
      NEW.project_id,
      v_tenant_id,
      'expense',
      'Materiais',
      'Compra de materiais' || CASE WHEN v_supplier_name IS NOT NULL THEN ' — ' || v_supplier_name ELSE '' END,
      v_total,
      NEW.purchase_date,
      NEW.supplier_id,
      'pending',
      true,
      NEW.id,
      NEW.created_by
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Este trigger roda após atualização de total_amount, inserido via trigger de items
-- Para simplicidade, o auto-post de materiais é chamado via Server Action após inserir os items
