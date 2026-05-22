-- Compras de materiais
CREATE TABLE IF NOT EXISTS material_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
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
CREATE TABLE IF NOT EXISTS material_purchase_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id UUID NOT NULL REFERENCES material_purchases(id) ON DELETE CASCADE,
  material_id UUID NOT NULL REFERENCES materials(id),
  quantity NUMERIC(12,3) NOT NULL,
  unit_cost NUMERIC(14,2) NOT NULL,
  total_cost NUMERIC(14,2) GENERATED ALWAYS AS (quantity * unit_cost) STORED
);

-- Consumo de materiais em campo
CREATE TABLE IF NOT EXISTS material_usages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  material_id UUID NOT NULL REFERENCES materials(id),
  schedule_stage_id UUID REFERENCES schedule_stages(id),
  quantity NUMERIC(12,3) NOT NULL,
  date DATE NOT NULL,
  notes TEXT,
  created_by UUID REFERENCES profiles(id)
);
