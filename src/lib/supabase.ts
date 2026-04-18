import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

export type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price_pence: number;
  currency: string;
  category: 'starters' | 'mains' | 'desserts';
  image_url: string | null;
  sort_order: number;
  is_available: boolean;
  dietary_tags: string[] | null;
  created_at: string;
};

export type Reservation = {
  id?: string;
  guest_name: string;
  guest_email: string;
  guest_phone?: string | null;
  reservation_date: string;
  reservation_time: string;
  party_size: number;
  special_requests?: string | null;
  status?: string;
};

export type ContentEntry = {
  id: string;
  slug: string;
  title: string;
  body: string | null;
  seo_description: string | null;
  published_at: string | null;
  created_at: string;
};

export function formatPrice(pence: number, currency = 'GBP'): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    minimumFractionDigits: pence % 100 === 0 ? 0 : 2,
  }).format(pence / 100);
}
