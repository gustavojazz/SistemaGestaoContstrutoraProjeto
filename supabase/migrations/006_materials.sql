-- Catálogo de materiais por tenant
CREATE TABLE IF NOT EXISTS materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name TEXT NOT NULL,
  unit TEXT NOT NULL,
  category TEXT,
  min_stock NUMERIC(12,3) DEFAULT 0
);
