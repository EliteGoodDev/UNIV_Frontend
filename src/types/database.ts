export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          wallet_address: string
          created_at: string
          onboarding_completed: boolean
        }
        Insert: {
          id?: string
          wallet_address: string
          created_at?: string
          onboarding_completed?: boolean
        }
        Update: {
          id?: string
          wallet_address?: string
          created_at?: string
          onboarding_completed?: boolean
        }
      }
      systems: {
        Row: {
          id: string
          user_id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          created_at?: string
        }
      }
      planets: {
        Row: {
          id: string
          system_id: string
          name: string
          level: number
          position: number
          investment: number
          rewards: number
          created_at: string
        }
        Insert: {
          id?: string
          system_id: string
          name: string
          level?: number
          position: number
          investment: number
          rewards?: number
          created_at?: string
        }
        Update: {
          id?: string
          system_id?: string
          name?: string
          level?: number
          position?: number
          investment?: number
          rewards?: number
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}