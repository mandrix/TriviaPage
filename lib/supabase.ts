import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://demo.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'demo_key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types for our database
export interface Database {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string
          name: string
          country_code: string
          logo_url?: string
          primary_color: string
          secondary_color: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          country_code: string
          logo_url?: string
          primary_color: string
          secondary_color: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          country_code?: string
          logo_url?: string
          primary_color?: string
          secondary_color?: string
          created_at?: string
          updated_at?: string
        }
      }
      campaigns: {
        Row: {
          id: string
          tenant_id: string
          name: string
          description?: string
          background_image?: string
          background_color?: string
          is_active: boolean
          cooldown_days: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          tenant_id: string
          name: string
          description?: string
          background_image?: string
          background_color?: string
          is_active?: boolean
          cooldown_days?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          tenant_id?: string
          name?: string
          description?: string
          background_image?: string
          background_color?: string
          is_active?: boolean
          cooldown_days?: number
          created_at?: string
          updated_at?: string
        }
      }
      questions: {
        Row: {
          id: string
          campaign_id: string
          question: string
          type: 'single' | 'boolean'
          options?: string[]
          correct_answer: string
          points: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          campaign_id: string
          question: string
          type: 'single' | 'boolean'
          options?: string[]
          correct_answer: string
          points?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          campaign_id?: string
          question?: string
          type?: 'single' | 'boolean'
          options?: string[]
          correct_answer?: string
          points?: number
          created_at?: string
          updated_at?: string
        }
      }
      prizes: {
        Row: {
          id: string
          campaign_id: string
          sku: string
          name: string
          description?: string
          image_url?: string
          stock: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          campaign_id: string
          sku: string
          name: string
          description?: string
          image_url?: string
          stock: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          campaign_id?: string
          sku?: string
          name?: string
          description?: string
          image_url?: string
          stock?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      trivia_runs: {
        Row: {
          id: string
          user_id: string
          campaign_id: string
          score: number
          total_questions: number
          completed_at: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          campaign_id: string
          score: number
          total_questions: number
          completed_at: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          campaign_id?: string
          score?: number
          total_questions?: number
          completed_at?: string
          created_at?: string
        }
      }
      prize_assignments: {
        Row: {
          id: string
          user_id: string
          prize_id: string
          assigned_at: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          prize_id: string
          assigned_at: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          prize_id?: string
          assigned_at?: string
          created_at?: string
        }
      }
      cooldowns: {
        Row: {
          id: string
          user_id: string
          tenant_id: string
          expires_at: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          tenant_id: string
          expires_at: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          tenant_id?: string
          expires_at?: string
          created_at?: string
        }
      }
    }
  }
}
