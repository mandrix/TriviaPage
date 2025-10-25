-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create tenants table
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

-- Create campaigns table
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

-- Create questions table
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

-- Create prizes table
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

-- Create trivia_runs table
CREATE TABLE IF NOT EXISTS trivia_runs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  score INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create prize_assignments table
CREATE TABLE IF NOT EXISTS prize_assignments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prize_id UUID NOT NULL REFERENCES prizes(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create cooldowns table
CREATE TABLE IF NOT EXISTS cooldowns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, tenant_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_campaigns_tenant_id ON campaigns(tenant_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_is_active ON campaigns(is_active);
CREATE INDEX IF NOT EXISTS idx_questions_campaign_id ON questions(campaign_id);
CREATE INDEX IF NOT EXISTS idx_prizes_campaign_id ON prizes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_prizes_is_active ON prizes(is_active);
CREATE INDEX IF NOT EXISTS idx_trivia_runs_user_id ON trivia_runs(user_id);
CREATE INDEX IF NOT EXISTS idx_trivia_runs_campaign_id ON trivia_runs(campaign_id);
CREATE INDEX IF NOT EXISTS idx_prize_assignments_user_id ON prize_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_cooldowns_user_tenant ON cooldowns(user_id, tenant_id);

-- Enable Row Level Security on all tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE prizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trivia_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE prize_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE cooldowns ENABLE ROW LEVEL SECURITY;

-- RLS Policies for tenants (public read access)
CREATE POLICY "Tenants are viewable by everyone" ON tenants
  FOR SELECT USING (true);

-- RLS Policies for campaigns (public read access)
CREATE POLICY "Campaigns are viewable by everyone" ON campaigns
  FOR SELECT USING (true);

-- RLS Policies for questions (public read access)
CREATE POLICY "Questions are viewable by everyone" ON questions
  FOR SELECT USING (true);

-- RLS Policies for prizes (public read access)
CREATE POLICY "Prizes are viewable by everyone" ON prizes
  FOR SELECT USING (true);

-- RLS Policies for trivia_runs (users can only see their own runs)
CREATE POLICY "Users can view their own trivia runs" ON trivia_runs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own trivia runs" ON trivia_runs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for prize_assignments (users can only see their own assignments)
CREATE POLICY "Users can view their own prize assignments" ON prize_assignments
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own prize assignments" ON prize_assignments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for cooldowns (users can only see their own cooldowns)
CREATE POLICY "Users can view their own cooldowns" ON cooldowns
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cooldowns" ON cooldowns
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON campaigns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_questions_updated_at BEFORE UPDATE ON questions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_prizes_updated_at BEFORE UPDATE ON prizes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data
INSERT INTO tenants (name, country_code, primary_color, secondary_color) VALUES
  ('Costa Rica', 'CR', '#0066CC', '#FF6600'),
  ('México', 'MX', '#00AA00', '#FF0000'),
  ('Argentina', 'AR', '#87CEEB', '#FFD700')
ON CONFLICT (country_code) DO NOTHING;

-- Insert sample campaigns
INSERT INTO campaigns (tenant_id, name, description, is_active, cooldown_days) 
SELECT 
  t.id,
  'Trivia Navideña ' || t.country_code,
  'Campaña especial de Navidad para ' || t.name,
  true,
  7
FROM tenants t
ON CONFLICT DO NOTHING;

-- Insert sample questions
INSERT INTO questions (campaign_id, question, type, options, correct_answer, points)
SELECT 
  c.id,
  '¿Cuál es la capital de ' || t.name || '?',
  'single',
  CASE t.country_code
    WHEN 'CR' THEN '["San José", "Cartago", "Heredia", "Alajuela"]'::jsonb
    WHEN 'MX' THEN '["Ciudad de México", "Guadalajara", "Monterrey", "Puebla"]'::jsonb
    WHEN 'AR' THEN '["Buenos Aires", "Córdoba", "Rosario", "Mendoza"]'::jsonb
  END,
  CASE t.country_code
    WHEN 'CR' THEN 'San José'
    WHEN 'MX' THEN 'Ciudad de México'
    WHEN 'AR' THEN 'Buenos Aires'
  END,
  10
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
ON CONFLICT DO NOTHING;

-- Insert sample prizes
INSERT INTO prizes (campaign_id, sku, name, description, stock, is_active)
SELECT 
  c.id,
  'PRIZE-001-' || t.country_code,
  'Gift Card $50 - ' || t.name,
  'Tarjeta de regalo de $50 para ' || t.name,
  100,
  true
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
ON CONFLICT (campaign_id, sku) DO NOTHING;
