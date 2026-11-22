// Generated from the Supabase schema (project "Imeerial barbers"), with the
// unused TablesInsert / TablesUpdate / CompositeTypes helpers left out.
// Regenerate after schema changes rather than editing by hand.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      barbers: {
        Row: {
          active: boolean
          bio: string | null
          created_at: string | null
          id: string
          initials: string | null
          name: string
          photo_url: string | null
          role_title: string | null
          sort: number
        }
        Insert: {
          active?: boolean
          bio?: string | null
          created_at?: string | null
          id?: string
          initials?: string | null
          name: string
          photo_url?: string | null
          role_title?: string | null
          sort?: number
        }
        Update: {
          active?: boolean
          bio?: string | null
          created_at?: string | null
          id?: string
          initials?: string | null
          name?: string
          photo_url?: string | null
          role_title?: string | null
          sort?: number
        }
        Relationships: []
      }
      bookings: {
        Row: {
          barber_id: string
          cancel_token: string
          created_at: string | null
          customer_email: string | null
          customer_name: string
          customer_phone: string
          ends_at: string
          id: string
          notes: string | null
          price_cents_at_booking: number
          service_id: string
          source: string
          starts_at: string
          status: Database["public"]["Enums"]["booking_status"]
          updated_at: string | null
        }
        Insert: {
          barber_id: string
          cancel_token?: string
          created_at?: string | null
          customer_email?: string | null
          customer_name: string
          customer_phone: string
          ends_at: string
          id?: string
          notes?: string | null
          price_cents_at_booking: number
          service_id: string
          source?: string
          starts_at: string
          status?: Database["public"]["Enums"]["booking_status"]
          updated_at?: string | null
        }
        Update: {
          barber_id?: string
          cancel_token?: string
          created_at?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string
          ends_at?: string
          id?: string
          notes?: string | null
          price_cents_at_booking?: number
          service_id?: string
          source?: string
          starts_at?: string
          status?: Database["public"]["Enums"]["booking_status"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_barber_id_fkey"
            columns: ["barber_id"]
            isOneToOne: false
            referencedRelation: "barbers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      opening_hours: {
        Row: {
          barber_id: string
          close_time: string | null
          open_time: string | null
          weekday: number
        }
        Insert: {
          barber_id: string
          close_time?: string | null
          open_time?: string | null
          weekday: number
        }
        Update: {
          barber_id?: string
          close_time?: string | null
          open_time?: string | null
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "opening_hours_barber_id_fkey"
            columns: ["barber_id"]
            isOneToOne: false
            referencedRelation: "barbers"
            referencedColumns: ["id"]
          },
        ]
      }
      page_views: {
        Row: {
          created_at: string
          id: number
          path: string
          source: string
          visit_id: string
        }
        Insert: {
          created_at?: string
          id?: never
          path: string
          source?: string
          visit_id: string
        }
        Update: {
          created_at?: string
          id?: never
          path?: string
          source?: string
          visit_id?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          active: boolean
          description: string | null
          duration_min: number
          id: string
          image_url: string | null
          name: string
          price_cents: number
          price_is_from: boolean
          slug: string
          sort: number
        }
        Insert: {
          active?: boolean
          description?: string | null
          duration_min?: number
          id?: string
          image_url?: string | null
          name: string
          price_cents: number
          price_is_from?: boolean
          slug: string
          sort?: number
        }
        Update: {
          active?: boolean
          description?: string | null
          duration_min?: number
          id?: string
          image_url?: string | null
          name?: string
          price_cents?: number
          price_is_from?: boolean
          slug?: string
          sort?: number
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          address: string | null
          booking_window_days: number | null
          cancel_policy_hours: number | null
          contact_email: string | null
          id: boolean
          late_policy_min: number | null
          min_notice_min: number | null
          phone: string | null
          shop_name: string | null
          slot_interval_min: number | null
        }
        Insert: {
          address?: string | null
          booking_window_days?: number | null
          cancel_policy_hours?: number | null
          contact_email?: string | null
          id?: boolean
          late_policy_min?: number | null
          min_notice_min?: number | null
          phone?: string | null
          shop_name?: string | null
          slot_interval_min?: number | null
        }
        Update: {
          address?: string | null
          booking_window_days?: number | null
          cancel_policy_hours?: number | null
          contact_email?: string | null
          id?: boolean
          late_policy_min?: number | null
          min_notice_min?: number | null
          phone?: string | null
          shop_name?: string | null
          slot_interval_min?: number | null
        }
        Relationships: []
      }
      staff: {
        Row: {
          barber_id: string | null
          created_at: string | null
          role: Database["public"]["Enums"]["staff_role"]
          user_id: string
        }
        Insert: {
          barber_id?: string | null
          created_at?: string | null
          role?: Database["public"]["Enums"]["staff_role"]
          user_id: string
        }
        Update: {
          barber_id?: string | null
          created_at?: string | null
          role?: Database["public"]["Enums"]["staff_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_barber_id_fkey"
            columns: ["barber_id"]
            isOneToOne: false
            referencedRelation: "barbers"
            referencedColumns: ["id"]
          },
        ]
      }
      time_blocks: {
        Row: {
          all_day: boolean
          barber_id: string
          created_at: string | null
          created_by: string | null
          ends_at: string
          id: string
          reason: string | null
          starts_at: string
        }
        Insert: {
          all_day?: boolean
          barber_id: string
          created_at?: string | null
          created_by?: string | null
          ends_at: string
          id?: string
          reason?: string | null
          starts_at: string
        }
        Update: {
          all_day?: boolean
          barber_id?: string
          created_at?: string | null
          created_by?: string | null
          ends_at?: string
          id?: string
          reason?: string | null
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_blocks_barber_id_fkey"
            columns: ["barber_id"]
            isOneToOne: false
            referencedRelation: "barbers"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      admin_bookings: {
        Row: {
          barber_id: string | null
          barber_name: string | null
          cancel_token: string | null
          created_at: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          ends_at: string | null
          id: string | null
          local_date: string | null
          notes: string | null
          price_cents_at_booking: number | null
          service_id: string | null
          service_name: string | null
          source: string | null
          starts_at: string | null
          status: Database["public"]["Enums"]["booking_status"] | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_barber_id_fkey"
            columns: ["barber_id"]
            isOneToOne: false
            referencedRelation: "barbers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_site_stats: { Args: { p_date: string }; Returns: Json }
      admin_stats: {
        Args: { p_date: string }
        Returns: {
          bookings_today: number
          cancellations_week: number
          online_last_7: number
          online_prev_7: number
          still_to_come: number
          this_week: number
        }[]
      }
      cancel_booking_by_token: { Args: { p_token: string }; Returns: boolean }
      close_slot: {
        Args: {
          p_all_day?: boolean
          p_barber_id: string
          p_ends_at: string
          p_reason?: string
          p_starts_at: string
        }
        Returns: string
      }
      create_booking: {
        Args: {
          p_barber_id: string
          p_email?: string
          p_name: string
          p_notes?: string
          p_phone: string
          p_service_id: string
          p_starts_at: string
        }
        Returns: {
          cancel_token: string
          id: string
        }[]
      }
      get_available_slots: {
        Args: { p_barber_id: string; p_date: string; p_service_id: string }
        Returns: string[]
      }
      get_day_slots_admin: {
        Args: { p_barber_id: string; p_date: string }
        Returns: {
          block_id: string
          booking_id: string
          slot_end: string
          slot_start: string
          state: string
        }[]
      }
      is_owner: { Args: never; Returns: boolean }
      is_staff: { Args: never; Returns: boolean }
      record_page_view: {
        Args: { p_path: string; p_source: string; p_visit_id: string }
        Returns: undefined
      }
      reopen_slot: { Args: { p_block_id: string }; Returns: undefined }
      set_booking_status: {
        Args: {
          p_booking_id: string
          p_status: Database["public"]["Enums"]["booking_status"]
        }
        Returns: undefined
      }
      set_day_closures: {
        Args: {
          p_barber_id: string
          p_close?: string[]
          p_date: string
          p_open?: string[]
          p_reason?: string
          p_whole_day?: boolean
        }
        Returns: undefined
      }
    }
    Enums: {
      booking_status: "booked" | "done" | "no_show" | "cancelled"
      staff_role: "owner" | "barber"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never
