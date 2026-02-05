import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      machines: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      energy_readings: {
        Row: {
          id: string;
          machine_id: string;
          energy_kwh: number;
          timestamp: string;
          created_at: string;
        };
      };
      user_preferences: {
        Row: {
          id: string;
          user_id: string;
          theme: 'light' | 'dark';
          created_at: string;
          updated_at: string;
        };
      };
      queries: {
        Row: {
          id: string;
          question: string;
          answer: string;
          display_order: number;
          created_at: string;
        };
      };
    };
  };
};
