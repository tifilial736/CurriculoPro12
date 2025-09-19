/*
  # Criar administrador específico

  1. Função para criar admin por email
    - Busca usuário pelo email na tabela auth.users
    - Adiciona como super_admin na tabela admin_users
    - Concede todas as permissões administrativas

  2. Execução automática
    - Torna rodolfo-souza-2012@hotmail.com administrador
    - Apenas se o usuário existir no sistema
    - Evita duplicatas com ON CONFLICT
*/

-- Função para criar admin por email
CREATE OR REPLACE FUNCTION create_admin_by_email(admin_email TEXT)
RETURNS VOID AS $$
DECLARE
  target_user_id UUID;
BEGIN
  -- Buscar o usuário pelo email
  SELECT id INTO target_user_id
  FROM auth.users
  WHERE email = admin_email;

  -- Se o usuário existe, torná-lo admin
  IF target_user_id IS NOT NULL THEN
    INSERT INTO admin_users (user_id, role, permissions, created_at)
    VALUES (
      target_user_id,
      'super_admin',
      '["view_payments", "view_users", "view_analytics", "manage_plans", "manage_admins", "manage_users", "view_reports"]'::jsonb,
      now()
    )
    ON CONFLICT (user_id) 
    DO UPDATE SET 
      role = 'super_admin',
      permissions = '["view_payments", "view_users", "view_analytics", "manage_plans", "manage_admins", "manage_users", "view_reports"]'::jsonb;
    
    RAISE NOTICE 'Usuário % foi promovido a administrador', admin_email;
  ELSE
    RAISE NOTICE 'Usuário % não encontrado', admin_email;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Executar a função para criar o admin específico
SELECT create_admin_by_email('rodolfo-souza-2012@hotmail.com');

-- Remover a função após uso (opcional)
DROP FUNCTION IF EXISTS create_admin_by_email(TEXT);