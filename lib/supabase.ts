import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type User = {
  id: string;
  email: string;
  full_name: string | null;
  stripe_customer_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Subscription = {
  id: string;
  user_id: string;
  stripe_subscription_id: string | null;
  plan_type: 'free' | 'solo' | 'pme';
  status: 'active' | 'canceled' | 'past_due' | 'trialing';
  contracts_limit: number;
  contracts_used: number;
  current_period_start: string;
  current_period_end: string;
  created_at: string;
  updated_at: string;
};

export type Contract = {
  id: string;
  user_id: string;
  title: string;
  file_name: string;
  file_url: string | null;
  file_type: string | null;
  analysis_status: 'pending' | 'processing' | 'completed' | 'failed';
  analysis_result: AnalysisData | null;
  risk_score: number | null;
  created_at: string;
  updated_at: string;
};

export type AnalysisCard = {
  clause_title: string;
  risk_level: 'red' | 'orange' | 'green';
  summary_simple: string;
  recommendation: string;
};

export type AnalysisData = {
  contract_title: string;
  global_summary: string;
  risk_score_percent: number;
  analysis_cards: AnalysisCard[];
};
