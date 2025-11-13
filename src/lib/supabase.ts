import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Invoice {
  id?: string;
  invoice_number: string;
  type: 'invoice' | 'estimation';
  client_name: string;
  client_address: string;
  client_phone: string;
  client_email: string;
  invoice_date: string;
  terms_days: number;
  created_at?: string;
  updated_at?: string;
}

export interface Vehicle {
  id?: string;
  invoice_id?: string;
  license_plate: string;
  vin_number: string;
  year: number;
  make: string;
  model: string;
  engine: string;
  transmission: string;
  traction: string;
  millage: number;
  fuel: string;
}

export interface InvoicePart {
  id?: string;
  invoice_id?: string;
  description: string;
  part_number: string;
  quantity: number;
  price: number;
  line_total: number;
  sort_order?: number;
}

export interface InvoiceService {
  id?: string;
  invoice_id?: string;
  description: string;
  rate: number;
  hours: number;
  cost: number;
  sort_order?: number;
}

export interface InvoiceTotals {
  invoice_id?: string;
  total_parts: number;
  total_labor: number;
  tax_rate: number;
  tax_amount: number;
  grand_total: number;
}

export interface CompleteInvoice {
  invoice: Invoice;
  vehicle: Vehicle;
  parts: InvoicePart[];
  services: InvoiceService[];
  totals: InvoiceTotals;
}
