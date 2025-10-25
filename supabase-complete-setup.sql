-- Script completo para crear la base de datos en Supabase
-- Ejecuta este script en el SQL Editor de Supabase

-- ============================================
-- 1. HABILITAR EXTENSIONES
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 2. CREAR TABLAS
-- ============================================

-- Tabla de tenants (países/mercados)
CREATE TABLE IF NOT EXISTS tenants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  country_code VARCHAR(3) NOT NULL UNIQUE,
  logo_url TEXT,
  primary_color VARCHAR(7) NOT NULL DEFAULT '#3b82f6',
  secondary_color VARCHAR(7) NOT NULL DEFAULT '#10b981',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de campañas
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  background_image TEXT,
  background_color VARCHAR(7),
  is_active BOOLEAN DEFAULT FALSE,
  cooldown_days INTEGER DEFAULT 7,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de preguntas
CREATE TABLE IF NOT EXISTS questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  type VARCHAR(10) NOT NULL CHECK (type IN ('single', 'boolean')),
  options JSONB,
  correct_answer TEXT NOT NULL,
  points INTEGER DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de premios
CREATE TABLE IF NOT EXISTS prizes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  sku VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  image_url TEXT,
  stock INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(campaign_id, sku)
);

-- Tabla de jugadas de trivia
CREATE TABLE IF NOT EXISTS trivia_runs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  score INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de asignaciones de premios
CREATE TABLE IF NOT EXISTS prize_assignments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prize_id UUID NOT NULL REFERENCES prizes(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de cooldowns
CREATE TABLE IF NOT EXISTS cooldowns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, tenant_id)
);

-- ============================================
-- 3. CREAR ÍNDICES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_campaigns_tenant_id ON campaigns(tenant_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_is_active ON campaigns(is_active);
CREATE INDEX IF NOT EXISTS idx_questions_campaign_id ON questions(campaign_id);
CREATE INDEX IF NOT EXISTS idx_prizes_campaign_id ON prizes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_prizes_is_active ON prizes(is_active);
CREATE INDEX IF NOT EXISTS idx_trivia_runs_user_id ON trivia_runs(user_id);
CREATE INDEX IF NOT EXISTS idx_trivia_runs_campaign_id ON trivia_runs(campaign_id);
CREATE INDEX IF NOT EXISTS idx_prize_assignments_user_id ON prize_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_cooldowns_user_tenant ON cooldowns(user_id, tenant_id);

-- ============================================
-- 4. HABILITAR ROW LEVEL SECURITY
-- ============================================
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE prizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trivia_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE prize_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE cooldowns ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 5. CREAR POLÍTICAS RLS
-- ============================================

-- Políticas para tenants (lectura pública)
CREATE POLICY "Tenants are viewable by everyone" ON tenants
  FOR SELECT USING (true);

-- Políticas para campaigns (lectura pública)
CREATE POLICY "Campaigns are viewable by everyone" ON campaigns
  FOR SELECT USING (true);

-- Políticas para questions (lectura pública)
CREATE POLICY "Questions are viewable by everyone" ON questions
  FOR SELECT USING (true);

-- Políticas para prizes (lectura pública)
CREATE POLICY "Prizes are viewable by everyone" ON prizes
  FOR SELECT USING (true);

-- Políticas para trivia_runs (usuarios ven solo sus propias jugadas)
CREATE POLICY "Users can view their own trivia runs" ON trivia_runs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own trivia runs" ON trivia_runs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Políticas para prize_assignments (usuarios ven solo sus propios premios)
CREATE POLICY "Users can view their own prize assignments" ON prize_assignments
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own prize assignments" ON prize_assignments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Políticas para cooldowns (usuarios ven solo sus propios cooldowns)
CREATE POLICY "Users can view their own cooldowns" ON cooldowns
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cooldowns" ON cooldowns
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================
-- 6. CREAR FUNCIONES
-- ============================================

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Función para asegurar solo una campaña activa por tenant
CREATE OR REPLACE FUNCTION ensure_single_active_campaign()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_active = true THEN
    UPDATE campaigns 
    SET is_active = false 
    WHERE tenant_id = NEW.tenant_id 
    AND id != NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Función para asignar premio aleatorio
CREATE OR REPLACE FUNCTION assign_random_prize(
  p_user_id UUID,
  p_campaign_id UUID
)
RETURNS UUID AS $$
DECLARE
  prize_id UUID;
  prize_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO prize_count
  FROM prizes 
  WHERE campaign_id = p_campaign_id 
  AND is_active = true 
  AND stock > 0;
  
  IF prize_count = 0 THEN
    RETURN NULL;
  END IF;
  
  SELECT id INTO prize_id
  FROM prizes 
  WHERE campaign_id = p_campaign_id 
  AND is_active = true 
  AND stock > 0
  ORDER BY RANDOM()
  LIMIT 1;
  
  UPDATE prizes 
  SET stock = stock - 1 
  WHERE id = prize_id;
  
  INSERT INTO prize_assignments (user_id, prize_id, assigned_at)
  VALUES (p_user_id, prize_id, NOW());
  
  RETURN prize_id;
END;
$$ language 'plpgsql';

-- Función para verificar cooldown de usuario
CREATE OR REPLACE FUNCTION check_user_cooldown(
  p_user_id UUID,
  p_tenant_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  cooldown_exists BOOLEAN;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM cooldowns 
    WHERE user_id = p_user_id 
    AND tenant_id = p_tenant_id 
    AND expires_at > NOW()
  ) INTO cooldown_exists;
  
  RETURN NOT cooldown_exists;
END;
$$ language 'plpgsql';

-- Función para establecer cooldown de usuario
CREATE OR REPLACE FUNCTION set_user_cooldown(
  p_user_id UUID,
  p_tenant_id UUID,
  p_days INTEGER
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO cooldowns (user_id, tenant_id, expires_at)
  VALUES (p_user_id, p_tenant_id, NOW() + INTERVAL '1 day' * p_days)
  ON CONFLICT (user_id, tenant_id) 
  DO UPDATE SET expires_at = NOW() + INTERVAL '1 day' * p_days;
END;
$$ language 'plpgsql';

-- ============================================
-- 7. CREAR TRIGGERS
-- ============================================

-- Triggers para updated_at
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON campaigns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_questions_updated_at BEFORE UPDATE ON questions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_prizes_updated_at BEFORE UPDATE ON prizes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger para campaña única activa
CREATE TRIGGER ensure_single_active_campaign_trigger
  BEFORE INSERT OR UPDATE ON campaigns
  FOR EACH ROW
  EXECUTE FUNCTION ensure_single_active_campaign();

-- ============================================
-- 8. INSERTAR DATOS DE PRUEBA
-- ============================================

-- Insertar tenants de ejemplo
INSERT INTO tenants (name, country_code, primary_color, secondary_color) VALUES
  ('Costa Rica', 'CR', '#0066CC', '#FF6600'),
  ('México', 'MX', '#00AA00', '#FF0000'),
  ('Argentina', 'AR', '#87CEEB', '#FFD700')
ON CONFLICT (country_code) DO NOTHING;

-- Insertar campañas de ejemplo
INSERT INTO campaigns (tenant_id, name, description, is_active, cooldown_days) 
SELECT 
  t.id,
  'Trivia Navideña ' || t.country_code,
  'Campaña especial de Navidad para ' || t.name,
  CASE WHEN t.country_code = 'CR' THEN true ELSE false END,
  7
FROM tenants t
ON CONFLICT DO NOTHING;

-- Insertar preguntas de ejemplo para Costa Rica
INSERT INTO questions (campaign_id, question, type, options, correct_answer, points)
SELECT 
  c.id,
  '¿Cuál es la capital de Costa Rica?',
  'single',
  '["San José", "Cartago", "Heredia", "Alajuela"]'::jsonb,
  'San José',
  10
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
WHERE t.country_code = 'CR'
ON CONFLICT DO NOTHING;

INSERT INTO questions (campaign_id, question, type, correct_answer, points)
SELECT 
  c.id,
  '¿Costa Rica tiene costa en el Océano Pacífico?',
  'boolean',
  'true',
  10
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
WHERE t.country_code = 'CR'
ON CONFLICT DO NOTHING;

INSERT INTO questions (campaign_id, question, type, options, correct_answer, points)
SELECT 
  c.id,
  '¿Cuál es el animal nacional de Costa Rica?',
  'single',
  '["Jaguar", "Tucán", "Yigüirro", "Mono"]'::jsonb,
  'Yigüirro',
  10
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
WHERE t.country_code = 'CR'
ON CONFLICT DO NOTHING;

-- Insertar premios de ejemplo
INSERT INTO prizes (campaign_id, sku, name, description, stock, is_active)
SELECT 
  c.id,
  'GIFT-001-' || t.country_code,
  'Gift Card $50 - ' || t.name,
  'Tarjeta de regalo de $50 para ' || t.name,
  100,
  true
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
ON CONFLICT (campaign_id, sku) DO NOTHING;

INSERT INTO prizes (campaign_id, sku, name, description, stock, is_active)
SELECT 
  c.id,
  'GIFT-002-' || t.country_code,
  'Descuento 20% - ' || t.name,
  'Cupón de descuento del 20% para ' || t.name,
  200,
  true
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
ON CONFLICT (campaign_id, sku) DO NOTHING;

-- ============================================
-- ¡LISTO! Tu base de datos está configurada
-- ============================================



