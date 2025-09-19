/*
  # Corrigir relações e consultas do painel administrativo

  1. Adicionar colunas de relacionamento
    - `payment_id` em `user_subscriptions`
    - Garantir que `single_downloads` tenha `payment_id`
  
  2. Criar tabela `users` pública
    - Sincronizada com `auth.users`
    - Acessível via PostgREST
  
  3. Adicionar constraints de foreign key
    - Relacionar tabelas corretamente
    - Permitir joins no PostgREST
  
  4. Configurar triggers
    - Manter `users` sincronizada
    - Atualizar automaticamente
*/

-- Criar tabela users pública
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS na tabela users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Política para admins verem todos os usuários
CREATE POLICY "Admins can view all users"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE admin_users.user_id = auth.uid()
    )
  );

-- Adicionar payment_id em user_subscriptions se não existir
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_subscriptions' AND column_name = 'payment_id'
  ) THEN
    ALTER TABLE user_subscriptions ADD COLUMN payment_id uuid REFERENCES payments(id);
  END IF;
END $$;

-- Criar índice para performance
CREATE INDEX IF NOT EXISTS user_subscriptions_payment_id_idx ON user_subscriptions(payment_id);

-- Função para sincronizar usuários
CREATE OR REPLACE FUNCTION sync_user_to_public()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.users (id, email, created_at)
    VALUES (NEW.id, NEW.email, NEW.created_at)
    ON CONFLICT (id) DO UPDATE SET
      email = NEW.email,
      updated_at = now();
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    UPDATE public.users SET
      email = NEW.email,
      updated_at = now()
    WHERE id = NEW.id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    DELETE FROM public.users WHERE id = OLD.id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para sincronizar auth.users com public.users
DROP TRIGGER IF EXISTS sync_user_trigger ON auth.users;
CREATE TRIGGER sync_user_trigger
  AFTER INSERT OR UPDATE OR DELETE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION sync_user_to_public();

-- Sincronizar usuários existentes
INSERT INTO public.users (id, email, created_at)
SELECT id, email, created_at FROM auth.users
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  updated_at = now();