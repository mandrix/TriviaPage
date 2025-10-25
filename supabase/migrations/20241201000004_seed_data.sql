-- Migration: Seed Data
-- Description: Insert initial sample data for development
-- Created: 2024-12-01

-- Insert sample tenants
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
  CASE WHEN t.country_code = 'CR' THEN true ELSE false END,
  7
FROM tenants t
ON CONFLICT DO NOTHING;

-- Insert sample questions for Costa Rica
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

-- Insert sample questions for México
INSERT INTO questions (campaign_id, question, type, options, correct_answer, points)
SELECT 
  c.id,
  '¿Cuál es la capital de México?',
  'single',
  '["Ciudad de México", "Guadalajara", "Monterrey", "Puebla"]'::jsonb,
  'Ciudad de México',
  10
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
WHERE t.country_code = 'MX'
ON CONFLICT DO NOTHING;

INSERT INTO questions (campaign_id, question, type, correct_answer, points)
SELECT 
  c.id,
  '¿México tiene 32 estados?',
  'boolean',
  'true',
  10
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
WHERE t.country_code = 'MX'
ON CONFLICT DO NOTHING;

-- Insert sample questions for Argentina
INSERT INTO questions (campaign_id, question, type, options, correct_answer, points)
SELECT 
  c.id,
  '¿Cuál es la capital de Argentina?',
  'single',
  '["Buenos Aires", "Córdoba", "Rosario", "Mendoza"]'::jsonb,
  'Buenos Aires',
  10
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
WHERE t.country_code = 'AR'
ON CONFLICT DO NOTHING;

INSERT INTO questions (campaign_id, question, type, correct_answer, points)
SELECT 
  c.id,
  '¿Argentina ganó 3 Copas del Mundo?',
  'boolean',
  'true',
  10
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
WHERE t.country_code = 'AR'
ON CONFLICT DO NOTHING;

-- Insert sample prizes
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

INSERT INTO prizes (campaign_id, sku, name, description, stock, is_active)
SELECT 
  c.id,
  'GIFT-003-' || t.country_code,
  'Producto Local - ' || t.name,
  'Producto típico de ' || t.name,
  50,
  true
FROM campaigns c
JOIN tenants t ON c.tenant_id = t.id
ON CONFLICT (campaign_id, sku) DO NOTHING;



