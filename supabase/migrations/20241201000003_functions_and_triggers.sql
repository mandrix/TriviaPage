-- Migration: Functions and Triggers
-- Description: Add utility functions and triggers for data consistency
-- Created: 2024-12-01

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

-- Function to ensure only one active campaign per tenant
CREATE OR REPLACE FUNCTION ensure_single_active_campaign()
RETURNS TRIGGER AS $$
BEGIN
  -- If the new campaign is being activated
  IF NEW.is_active = true THEN
    -- Deactivate all other campaigns for this tenant
    UPDATE campaigns 
    SET is_active = false 
    WHERE tenant_id = NEW.tenant_id 
    AND id != NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for single active campaign
CREATE TRIGGER ensure_single_active_campaign_trigger
  BEFORE INSERT OR UPDATE ON campaigns
  FOR EACH ROW
  EXECUTE FUNCTION ensure_single_active_campaign();

-- Function to assign random prize
CREATE OR REPLACE FUNCTION assign_random_prize(
  p_user_id UUID,
  p_campaign_id UUID
)
RETURNS UUID AS $$
DECLARE
  prize_id UUID;
  prize_count INTEGER;
BEGIN
  -- Get count of available prizes for this campaign
  SELECT COUNT(*) INTO prize_count
  FROM prizes 
  WHERE campaign_id = p_campaign_id 
  AND is_active = true 
  AND stock > 0;
  
  -- If no prizes available, return NULL
  IF prize_count = 0 THEN
    RETURN NULL;
  END IF;
  
  -- Select random prize
  SELECT id INTO prize_id
  FROM prizes 
  WHERE campaign_id = p_campaign_id 
  AND is_active = true 
  AND stock > 0
  ORDER BY RANDOM()
  LIMIT 1;
  
  -- Decrease stock
  UPDATE prizes 
  SET stock = stock - 1 
  WHERE id = prize_id;
  
  -- Assign prize to user
  INSERT INTO prize_assignments (user_id, prize_id, assigned_at)
  VALUES (p_user_id, prize_id, NOW());
  
  RETURN prize_id;
END;
$$ language 'plpgsql';

-- Function to check user cooldown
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

-- Function to set user cooldown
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



