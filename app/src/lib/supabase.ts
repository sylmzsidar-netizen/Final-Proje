import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Supabase URL ve ANON KEY eksik. .env dosyanıza EXPO_PUBLIC_SUPABASE_URL ve EXPO_PUBLIC_SUPABASE_ANON_KEY ekleyin.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // React Native'de oturumu telefonda saklamak için depolama açıkça verilmeli;
    // verilmezse uygulama her açılışta yeniden giriş ister.
    storage: AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          phone: string | null;
          full_name: string;
          role: string;
          verification_level: number;
          trust_score: number;
          violation_score: number;
          created_at: number;
        };
        Insert: {
          id: string;
          email: string | null;
          phone: string | null;
          full_name: string;
          role: string;
          verification_level?: number;
          trust_score?: number;
          violation_score?: number;
          created_at: number;
        };
        Update: {
          id?: string;
          email?: string | null;
          phone?: string | null;
          full_name?: string;
          role?: string;
          verification_level?: number;
          trust_score?: number;
          violation_score?: number;
          created_at?: number;
        };
      };
      auctions: {
        Row: {
          id: string;
          seller_id: string;
          title: string;
          category: string;
          condition_note: string | null;
          description: string | null;
          start_price: number;
          current_price: number;
          min_increment: number;
          reserve_price: number | null;
          starts_at: number;
          ends_at: number;
          extension_count: number;
          status: string;
          winner_bid_id: string | null;
          photo_uri: string | null;
          created_at: number;
        };
        Insert: {
          id: string;
          seller_id: string;
          title: string;
          category: string;
          condition_note?: string | null;
          description?: string | null;
          start_price: number;
          current_price: number;
          min_increment: number;
          reserve_price?: number | null;
          starts_at: number;
          ends_at: number;
          extension_count?: number;
          status: string;
          winner_bid_id?: string | null;
          photo_uri?: string | null;
          created_at: number;
        };
        Update: {
          id?: string;
          seller_id?: string;
          title?: string;
          category?: string;
          condition_note?: string | null;
          description?: string | null;
          start_price?: number;
          current_price?: number;
          min_increment?: number;
          reserve_price?: number | null;
          starts_at?: number;
          ends_at?: number;
          extension_count?: number;
          status?: string;
          winner_bid_id?: string | null;
          photo_uri?: string | null;
          created_at?: number;
        };
      };
      bids: {
        Row: {
          id: string;
          auction_id: string;
          bidder_id: string;
          amount: number;
          source: string;
          idempotency_key: string;
          created_at: number;
        };
        Insert: {
          id: string;
          auction_id: string;
          bidder_id: string;
          amount: number;
          source: string;
          idempotency_key: string;
          created_at: number;
        };
        Update: {
          id?: string;
          auction_id?: string;
          bidder_id?: string;
          amount?: number;
          source?: string;
          idempotency_key?: string;
          created_at?: number;
        };
      };
      pending_bids: {
        Row: {
          local_id: string;
          auction_id: string;
          amount: number;
          idempotency_key: string;
          created_at: number;
        };
        Insert: {
          local_id: string;
          auction_id: string;
          amount: number;
          idempotency_key: string;
          created_at: number;
        };
        Update: {
          local_id?: string;
          auction_id?: string;
          amount?: number;
          idempotency_key?: string;
          created_at?: number;
        };
      };
    };
  };
};