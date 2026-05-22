-- Fornecedores
CREATE TABLE IF NOT EXISTS suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name TEXT NOT NULL,
  document TEXT,
  email TEXT,
  phone TEXT,
  type TEXT CHECK (type IN ('material', 'service', 'both'))
);
