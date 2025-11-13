/*
  # Invoice System Database Schema

  ## Overview
  Creates a comprehensive invoice/estimation system for Roberto's Auto Services
  supporting both parts and services tracking with client and vehicle information.

  ## Tables Created

  ### 1. invoices
  Main invoice/estimation records
  - id (uuid, primary key)
  - invoice_number (text, unique) - Auto-generated invoice number
  - type (text) - 'invoice' or 'estimation'
  - client_name (text)
  - client_address (text)
  - client_phone (text)
  - client_email (text)
  - invoice_date (date)
  - terms_days (integer) - Payment terms in days
  - created_at (timestamptz)
  - updated_at (timestamptz)

  ### 2. vehicles
  Vehicle information for each invoice
  - id (uuid, primary key)
  - invoice_id (uuid, foreign key)
  - license_plate (text)
  - vin_number (text)
  - year (integer)
  - make (text)
  - model (text)
  - engine (text)
  - transmission (text)
  - traction (text)
  - millage (integer)
  - fuel (text)

  ### 3. invoice_parts
  Parts listed in invoices
  - id (uuid, primary key)
  - invoice_id (uuid, foreign key)
  - description (text)
  - part_number (text)
  - quantity (numeric)
  - price (numeric)
  - line_total (numeric)
  - sort_order (integer)

  ### 4. invoice_services
  Services listed in invoices
  - id (uuid, primary key)
  - invoice_id (uuid, foreign key)
  - description (text)
  - rate (numeric)
  - hours (numeric)
  - cost (numeric)
  - sort_order (integer)

  ### 5. invoice_totals
  Calculated totals for invoices
  - invoice_id (uuid, primary key, foreign key)
  - total_parts (numeric)
  - total_labor (numeric)
  - tax_rate (numeric)
  - tax_amount (numeric)
  - grand_total (numeric)

  ## Security
  - RLS enabled on all tables
  - Public access for create/read operations (suitable for standalone app)
  - Can be restricted later with authentication
*/

-- Create invoices table
CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number text UNIQUE NOT NULL,
  type text NOT NULL DEFAULT 'invoice' CHECK (type IN ('invoice', 'estimation')),
  client_name text NOT NULL,
  client_address text DEFAULT '',
  client_phone text DEFAULT '',
  client_email text DEFAULT '',
  invoice_date date NOT NULL DEFAULT CURRENT_DATE,
  terms_days integer DEFAULT 30,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  license_plate text DEFAULT '',
  vin_number text DEFAULT '',
  year integer,
  make text DEFAULT '',
  model text DEFAULT '',
  engine text DEFAULT '',
  transmission text DEFAULT '',
  traction text DEFAULT '',
  millage integer,
  fuel text DEFAULT ''
);

-- Create invoice_parts table
CREATE TABLE IF NOT EXISTS invoice_parts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description text NOT NULL,
  part_number text DEFAULT '',
  quantity numeric(10,2) NOT NULL DEFAULT 1,
  price numeric(10,2) NOT NULL DEFAULT 0,
  line_total numeric(10,2) NOT NULL DEFAULT 0,
  sort_order integer DEFAULT 0
);

-- Create invoice_services table
CREATE TABLE IF NOT EXISTS invoice_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description text NOT NULL,
  rate numeric(10,2) DEFAULT 0,
  hours numeric(10,2) NOT NULL DEFAULT 0,
  cost numeric(10,2) NOT NULL DEFAULT 0,
  sort_order integer DEFAULT 0
);

-- Create invoice_totals table
CREATE TABLE IF NOT EXISTS invoice_totals (
  invoice_id uuid PRIMARY KEY REFERENCES invoices(id) ON DELETE CASCADE,
  total_parts numeric(10,2) DEFAULT 0,
  total_labor numeric(10,2) DEFAULT 0,
  tax_rate numeric(5,2) DEFAULT 0,
  tax_amount numeric(10,2) DEFAULT 0,
  grand_total numeric(10,2) DEFAULT 0
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_vehicles_invoice_id ON vehicles(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoice_parts_invoice_id ON invoice_parts(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoice_services_invoice_id ON invoice_services(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(invoice_date DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_number ON invoices(invoice_number);

-- Enable Row Level Security
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_totals ENABLE ROW LEVEL SECURITY;

-- Create permissive policies for standalone app (no auth required)
CREATE POLICY "Allow public read access to invoices"
  ON invoices FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to invoices"
  ON invoices FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to invoices"
  ON invoices FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to invoices"
  ON invoices FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to vehicles"
  ON vehicles FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to vehicles"
  ON vehicles FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to vehicles"
  ON vehicles FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to vehicles"
  ON vehicles FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to invoice_parts"
  ON invoice_parts FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to invoice_parts"
  ON invoice_parts FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to invoice_parts"
  ON invoice_parts FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to invoice_parts"
  ON invoice_parts FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to invoice_services"
  ON invoice_services FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to invoice_services"
  ON invoice_services FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to invoice_services"
  ON invoice_services FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to invoice_services"
  ON invoice_services FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to invoice_totals"
  ON invoice_totals FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to invoice_totals"
  ON invoice_totals FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to invoice_totals"
  ON invoice_totals FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete to invoice_totals"
  ON invoice_totals FOR DELETE
  USING (true);

-- Function to auto-generate invoice numbers
CREATE OR REPLACE FUNCTION generate_invoice_number()
RETURNS text AS $$
DECLARE
  next_num integer;
  new_number text;
BEGIN
  SELECT COALESCE(MAX(CAST(invoice_number AS integer)), 67889) + 1
  INTO next_num
  FROM invoices
  WHERE invoice_number ~ '^\d+$';
  
  new_number := next_num::text;
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-set invoice number if not provided
CREATE OR REPLACE FUNCTION set_invoice_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.invoice_number IS NULL OR NEW.invoice_number = '' THEN
    NEW.invoice_number := generate_invoice_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_invoice_number
  BEFORE INSERT ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION set_invoice_number();

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_invoices_timestamp
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();