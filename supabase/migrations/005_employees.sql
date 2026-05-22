-- Funcionários / prestadores
CREATE TABLE IF NOT EXISTS employees (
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
