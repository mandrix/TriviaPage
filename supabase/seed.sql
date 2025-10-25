-- Seed data for development
-- This file is used by `supabase db seed`

-- Insert additional sample data for testing
INSERT INTO tenants (name, country_code, primary_color, secondary_color) VALUES
  ('Colombia', 'CO', '#FFD700', '#FF0000'),
  ('Perú', 'PE', '#FF0000', '#FFFFFF')
ON CONFLICT (country_code) DO NOTHING;

-- Insert more sample campaigns
INSERT INTO campaigns (tenant_id, name, description, is_active, cooldown_days) 
SELECT 
  t.id,
  'Trivia Cultural ' || t.country_code,
  'Campaña cultural para ' || t.name,
  false,
  5
FROM tenants t
WHERE t.country_code IN ('CO', 'PE')
ON CONFLICT DO NOTHING;

-- Insert more sample questions
INSERT INTO questions (campaign_id, question, type, options, correct_answer, points)
SELECT 
  c.id,
  '¿Cuál es la moneda de ' || t.name || '?',
  'single',
  CASE t.country_code
    WHEN 'CO' THEN '["Peso Colombiano", "Dólar", "Euro", "Real"]'::jsonb
    WHEN 'PE' THEN '["Sol Peruano", "Dólar", "Peso", "Real"]'::jsonb
  END,
  CASE t.country_code
    WHEN 'CO' THEN 'Peso Colombiano'
    WHEN 'PE' THEN 'Sol Peruano'
  END,
  10
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
WHERE t.country_code IN ('CO', 'PE')
ON CONFLICT DO NOTHING;
