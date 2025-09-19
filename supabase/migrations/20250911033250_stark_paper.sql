/*
  # Remove políticas recursivas e cria políticas simples

  1. Políticas Removidas
    - Todas as políticas que causam recursão infinita
    - Políticas que fazem referência cruzada entre tabelas

  2. Novas Políticas Simples
    - Baseadas apenas em auth.uid()
    - Sem verificações de admin que causam loops
    - Acesso direto aos dados do usuário

  3. Segurança
    - Usuários só acessam seus próprios dados
    - Planos públicos para todos
    - Admin será controlado pela aplicação
*/

-- Remover todas as políticas existentes que causam recursão
DROP POLICY IF EXISTS "Users can view own subscriptions" ON user_subscriptions;
DROP POLICY IF EXISTS "Users can insert own subscriptions" ON user_subscriptions;
DROP POLICY IF EXISTS "Admins can view all subscriptions" ON user_subscriptions;

DROP POLICY IF EXISTS "Users can view own payments" ON payments;
DROP POLICY IF EXISTS "Users can insert own payments" ON payments;
DROP POLICY IF EXISTS "Users can update own pending payments" ON payments;
DROP POLICY IF EXISTS "Admins can view all payments" ON payments;

DROP POLICY IF EXISTS "Users can view own downloads" ON single_downloads;
DROP POLICY IF EXISTS "Users can insert own downloads" ON single_downloads;
DROP POLICY IF EXISTS "Admins can view all downloads" ON single_downloads;

DROP POLICY IF EXISTS "Anyone can view active subscription plans" ON subscription_plans;
DROP POLICY IF EXISTS "Only admins can manage subscription plans" ON subscription_plans;

DROP POLICY IF EXISTS "Admins can view admin users" ON admin_users;

-- Desabilitar RLS temporariamente para recriar políticas
ALTER TABLE user_subscriptions DISABLE ROW LEVEL SECURITY;
ALTER TABLE payments DISABLE ROW LEVEL SECURITY;
ALTER TABLE single_downloads DISABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans DISABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users DISABLE ROW LEVEL SECURITY;

-- Reabilitar RLS
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE single_downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Criar políticas simples sem recursão

-- subscription_plans: Todos podem ver planos ativos
CREATE POLICY "Public can view active plans"
  ON subscription_plans
  FOR SELECT
  TO public
  USING (is_active = true);

-- user_subscriptions: Usuários só veem suas próprias assinaturas
CREATE POLICY "Users can view own subscriptions"
  ON user_subscriptions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own subscriptions"
  ON user_subscriptions
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- payments: Usuários só veem seus próprios pagamentos
CREATE POLICY "Users can view own payments"
  ON payments
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own payments"
  ON payments
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own payments"
  ON payments
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- single_downloads: Usuários só veem seus próprios downloads
CREATE POLICY "Users can view own downloads"
  ON single_downloads
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own downloads"
  ON single_downloads
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- admin_users: Política simples sem loops
CREATE POLICY "Users can view own admin status"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());