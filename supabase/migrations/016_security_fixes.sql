-- ============================================================
-- Segurança: tornar handle_new_user um no-op
-- O trigger continua existindo mas não cria profiles automaticamente.
-- Toda criação de profiles é feita via service role nas Server Actions.
-- Isso fecha a vulnerabilidade de elevação de privilégio via metadata.
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- Limpeza: remover função morta de auto-post de materiais.
-- O auto-post é feito na Server Action createPurchase().
-- Manter a função causaria duplicação se alguém adicionasse o trigger.
-- ============================================================
DROP FUNCTION IF EXISTS auto_post_material_cost();

-- ============================================================
-- Rastreabilidade: adicionar created_by em receivables
-- ============================================================
ALTER TABLE receivables
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES profiles(id);
