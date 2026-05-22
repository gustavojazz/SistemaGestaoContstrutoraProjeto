-- Obras
CREATE TABLE IF NOT EXISTS projects (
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
  portal_token UUID UNIQUE DEFAULT gen_random_uuid(),
  portal_token_expires_at TIMESTAMPTZ,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
