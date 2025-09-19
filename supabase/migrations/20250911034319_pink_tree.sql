/*
  # Configurar planos de assinatura e sistema de pagamentos

  1. Planos de Assinatura
    - Plano Básico (R$ 9,90/mês)
    - Plano Premium (R$ 19,90/mês)
    - Plano Profissional (R$ 29,90/mês)

  2. Políticas de Acesso
    - Apenas usuários com assinatura ativa podem baixar
    - Ou usuários que pagaram pelo download específico
    - Administradores têm acesso total

  3. Automação
    - Verificação automática de permissões
    - Expiração automática de assinaturas
    - Controle de downloads por plano
*/

-- Limpar planos existentes e inserir novos
DELETE FROM subscription_plans;

-- Inserir planos de assinatura
INSERT INTO subscription_plans (id, name, description, price, duration_months, max_resumes, max_downloads, features, is_active) VALUES
(
  gen_random_uuid(),
  'Plano Básico',
  'Ideal para quem está começando na carreira',
  9.90,
  1,
  5,
  10,
  '["Até 5 currículos", "10 downloads por mês", "Templates básicos", "Suporte por email"]'::jsonb,
  true
),
(
  gen_random_uuid(),
  'Plano Premium',
  'Para profissionais que querem se destacar',
  19.90,
  1,
  15,
  50,
  '["Até 15 currículos", "50 downloads por mês", "Todos os templates", "Suporte prioritário", "Personalização avançada"]'::jsonb,
  true
),
(
  gen_random_uuid(),
  'Plano Profissional',
  'Para recrutadores e empresas',
  29.90,
  1,
  -1,
  -1,
  '["Currículos ilimitados", "Downloads ilimitados", "Templates exclusivos", "Suporte 24/7", "API de integração", "Relatórios avançados"]'::jsonb,
  true
);

-- Função para verificar se usuário pode baixar currículo
CREATE OR REPLACE FUNCTION can_download_resume(user_uuid uuid, resume_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  is_admin boolean := false;
  has_active_subscription boolean := false;
  has_paid_download boolean := false;
BEGIN
  -- Verificar se é administrador
  SELECT EXISTS(
    SELECT 1 FROM admin_users 
    WHERE user_id = user_uuid
  ) INTO is_admin;
  
  IF is_admin THEN
    RETURN true;
  END IF;
  
  -- Verificar se tem assinatura ativa
  SELECT EXISTS(
    SELECT 1 FROM user_subscriptions 
    WHERE user_id = user_uuid 
    AND status = 'active' 
    AND expires_at > now()
  ) INTO has_active_subscription;
  
  IF has_active_subscription THEN
    RETURN true;
  END IF;
  
  -- Verificar se pagou pelo download específico
  SELECT EXISTS(
    SELECT 1 FROM single_downloads sd
    JOIN payments p ON sd.payment_id = p.id
    WHERE sd.user_id = user_uuid 
    AND sd.resume_id = resume_uuid
    AND p.status = 'approved'
  ) INTO has_paid_download;
  
  RETURN has_paid_download;
END;
$$;

-- Função para verificar limites de download
CREATE OR REPLACE FUNCTION check_download_limits(user_uuid uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  subscription_record record;
  downloads_this_month integer := 0;
  result jsonb;
BEGIN
  -- Buscar assinatura ativa
  SELECT us.*, sp.max_downloads, sp.name as plan_name
  INTO subscription_record
  FROM user_subscriptions us
  JOIN subscription_plans sp ON us.plan_id = sp.id
  WHERE us.user_id = user_uuid 
  AND us.status = 'active' 
  AND us.expires_at > now()
  ORDER BY us.expires_at DESC
  LIMIT 1;
  
  -- Se não tem assinatura
  IF subscription_record IS NULL THEN
    RETURN jsonb_build_object(
      'can_download', false,
      'reason', 'no_subscription',
      'message', 'Você precisa de uma assinatura ativa para baixar currículos'
    );
  END IF;
  
  -- Se tem downloads ilimitados
  IF subscription_record.max_downloads = -1 THEN
    RETURN jsonb_build_object(
      'can_download', true,
      'plan_name', subscription_record.plan_name,
      'downloads_remaining', 'unlimited'
    );
  END IF;
  
  -- Contar downloads deste mês
  SELECT COUNT(*)
  INTO downloads_this_month
  FROM single_downloads
  WHERE user_id = user_uuid
  AND downloaded_at >= date_trunc('month', now());
  
  -- Verificar se ainda tem downloads disponíveis
  IF downloads_this_month >= subscription_record.max_downloads THEN
    RETURN jsonb_build_object(
      'can_download', false,
      'reason', 'limit_exceeded',
      'message', 'Você atingiu o limite de downloads do seu plano este mês',
      'downloads_used', downloads_this_month,
      'downloads_limit', subscription_record.max_downloads
    );
  END IF;
  
  RETURN jsonb_build_object(
    'can_download', true,
    'plan_name', subscription_record.plan_name,
    'downloads_remaining', subscription_record.max_downloads - downloads_this_month,
    'downloads_used', downloads_this_month,
    'downloads_limit', subscription_record.max_downloads
  );
END;
$$;