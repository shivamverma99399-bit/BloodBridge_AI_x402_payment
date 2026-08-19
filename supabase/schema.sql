-- BloodBridge AI - Supabase PostgreSQL Schema
-- 6 Core HIS & Operational Tables

-- 1. Profiles (Auth / API Keys)
CREATE TABLE IF NOT EXISTS public.profiles (
  uid UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  company_name TEXT NOT NULL,
  api_key TEXT UNIQUE NOT NULL,
  subscription_plan TEXT NOT NULL CHECK (subscription_plan IN ('Starter', 'Professional', 'Enterprise')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. HIS Inventory Table
CREATE TABLE IF NOT EXISTS public.his_inventory (
  id TEXT PRIMARY KEY,
  barcode TEXT NOT NULL,
  blood_type TEXT NOT NULL,
  component TEXT NOT NULL,
  volume TEXT NOT NULL,
  collection_date TEXT NOT NULL,
  expiry_date TEXT NOT NULL,
  days_left INT NOT NULL,
  status TEXT NOT NULL,
  location TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. HIS Donations Table
CREATE TABLE IF NOT EXISTS public.his_donations (
  id TEXT PRIMARY KEY,
  donor_id TEXT NOT NULL,
  blood_type TEXT NOT NULL,
  component TEXT NOT NULL,
  volume TEXT NOT NULL,
  collection_date TEXT NOT NULL,
  expiry_date TEXT NOT NULL,
  location TEXT NOT NULL,
  barcode TEXT NOT NULL,
  remarks TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. HIS Blood Requests Table
CREATE TABLE IF NOT EXISTS public.his_blood_requests (
  id TEXT PRIMARY KEY,
  patient_id TEXT NOT NULL,
  patient_name TEXT NOT NULL,
  blood_type TEXT NOT NULL,
  units_requested INT NOT NULL,
  department TEXT NOT NULL,
  priority TEXT NOT NULL,
  status TEXT NOT NULL,
  requested_at TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. HIS Transactions Log Table
CREATE TABLE IF NOT EXISTS public.his_transactions (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  blood_type TEXT NOT NULL,
  operator TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  remarks TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Exchange Network Table (Connected Partner Organizations)
CREATE TABLE IF NOT EXISTS public.exchange_network (
  id TEXT PRIMARY KEY,
  organization_name TEXT NOT NULL,
  blood_group TEXT NOT NULL,
  available_units INT NOT NULL,
  location TEXT NOT NULL,
  distance_km NUMERIC(5, 1) NOT NULL,
  cold_chain_status TEXT NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Organization Settings Table
CREATE TABLE IF NOT EXISTS public.organization_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  org_name TEXT NOT NULL DEFAULT 'Apollo Blood Centre',
  org_type TEXT NOT NULL DEFAULT 'Hospital Blood Centre',
  location TEXT NOT NULL DEFAULT 'Metro Wing A, New Delhi',
  emergency_contact TEXT NOT NULL DEFAULT '+91 98765 43210',
  min_reserve_threshold INT DEFAULT 10,
  critical_threshold INT DEFAULT 5,
  forecast_horizon_days INT DEFAULT 7,
  expiry_threshold_days INT DEFAULT 5,
  api_key TEXT DEFAULT 'bb_live_9a8f2k4m1n',
  integration_endpoint TEXT DEFAULT 'https://api.bloodbridge.ai/v1',
  notification_email TEXT DEFAULT 'alerts@apolloblood.org',
  notification_sms TEXT DEFAULT '+91 98765 43210',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for security where appropriate
ALTER TABLE public.his_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.his_donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.his_blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.his_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exchange_network ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read/write access for demo/API integration
CREATE POLICY "Public full access to his_inventory" ON public.his_inventory FOR ALL USING (true);
CREATE POLICY "Public full access to his_donations" ON public.his_donations FOR ALL USING (true);
CREATE POLICY "Public full access to his_blood_requests" ON public.his_blood_requests FOR ALL USING (true);
CREATE POLICY "Public full access to his_transactions" ON public.his_transactions FOR ALL USING (true);
CREATE POLICY "Public full access to exchange_network" ON public.exchange_network FOR ALL USING (true);
CREATE POLICY "Public full access to organization_settings" ON public.organization_settings FOR ALL USING (true);
