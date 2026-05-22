-- Etapas do cronograma
CREATE TABLE IF NOT EXISTS schedule_stages (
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
