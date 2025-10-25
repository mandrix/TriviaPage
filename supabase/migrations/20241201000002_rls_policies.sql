-- Migration: Row Level Security Policies
-- Description: Add RLS policies for multi-tenant data isolation
-- Created: 2024-12-01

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



