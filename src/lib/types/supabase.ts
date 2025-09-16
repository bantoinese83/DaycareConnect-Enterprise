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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      api_keys: {
        Row: {
          corporation_id: string
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          name: string
          permissions: Json | null
        }
        Insert: {
          corporation_id: string
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          name: string
          permissions?: Json | null
        }
        Update: {
          corporation_id?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          name?: string
          permissions?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "api_keys_corporation_id_fkey"
            columns: ["corporation_id"]
            isOneToOne: false
            referencedRelation: "corporations"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          ip_address: unknown | null
          resource_id: string | null
          resource_type: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: unknown | null
          resource_id?: string | null
          resource_type: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: unknown | null
          resource_id?: string | null
          resource_type?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      children: {
        Row: {
          allergies: string | null
          created_at: string
          date_of_birth: string
          first_name: string
          id: string
          last_name: string
          parent_user_id: string
          special_needs: string | null
        }
        Insert: {
          allergies?: string | null
          created_at?: string
          date_of_birth: string
          first_name: string
          id?: string
          last_name: string
          parent_user_id: string
          special_needs?: string | null
        }
        Update: {
          allergies?: string | null
          created_at?: string
          date_of_birth?: string
          first_name?: string
          id?: string
          last_name?: string
          parent_user_id?: string
          special_needs?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "children_parent_user_id_fkey"
            columns: ["parent_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      communications: {
        Row: {
          child_id: string | null
          created_at: string
          daycare_provider_id: string
          id: string
          is_read: boolean
          message_content: string
          recipient_id: string
          sender_id: string
          timestamp: string
        }
        Insert: {
          child_id?: string | null
          created_at?: string
          daycare_provider_id: string
          id?: string
          is_read?: boolean
          message_content: string
          recipient_id: string
          sender_id: string
          timestamp?: string
        }
        Update: {
          child_id?: string | null
          created_at?: string
          daycare_provider_id?: string
          id?: string
          is_read?: boolean
          message_content?: string
          recipient_id?: string
          sender_id?: string
          timestamp?: string
        }
        Relationships: [
          {
            foreignKeyName: "communications_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communications_daycare_provider_id_fkey"
            columns: ["daycare_provider_id"]
            isOneToOne: false
            referencedRelation: "daycare_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "communications_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      corporations: {
        Row: {
          billing_email: string
          contact_person_id: string | null
          created_at: string
          id: string
          name: string
        }
        Insert: {
          billing_email: string
          contact_person_id?: string | null
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          billing_email?: string
          contact_person_id?: string | null
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "corporations_contact_person_id_fkey"
            columns: ["contact_person_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daycare_providers: {
        Row: {
          address: string
          capacity: number
          created_at: string
          email: string
          id: string
          name: string
          operating_hours: string
          phone_number: string
        }
        Insert: {
          address: string
          capacity: number
          created_at?: string
          email: string
          id?: string
          name: string
          operating_hours: string
          phone_number: string
        }
        Update: {
          address?: string
          capacity?: number
          created_at?: string
          email?: string
          id?: string
          name?: string
          operating_hours?: string
          phone_number?: string
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          body: string
          corporation_id: string | null
          created_at: string
          id: string
          is_active: boolean | null
          name: string
          subject: string
          updated_at: string
          variables: Json | null
        }
        Insert: {
          body: string
          corporation_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          name: string
          subject: string
          updated_at?: string
          variables?: Json | null
        }
        Update: {
          body?: string
          corporation_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          name?: string
          subject?: string
          updated_at?: string
          variables?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "email_templates_corporation_id_fkey"
            columns: ["corporation_id"]
            isOneToOne: false
            referencedRelation: "corporations"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollments: {
        Row: {
          child_id: string
          corporate_subsidy_amount: number
          created_at: string
          daycare_provider_id: string
          end_date: string | null
          id: string
          start_date: string
          status: string
          subsidy_program_id: string | null
        }
        Insert: {
          child_id: string
          corporate_subsidy_amount?: number
          created_at?: string
          daycare_provider_id: string
          end_date?: string | null
          id?: string
          start_date: string
          status?: string
          subsidy_program_id?: string | null
        }
        Update: {
          child_id?: string
          corporate_subsidy_amount?: number
          created_at?: string
          daycare_provider_id?: string
          end_date?: string | null
          id?: string
          start_date?: string
          status?: string
          subsidy_program_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_daycare_provider_id_fkey"
            columns: ["daycare_provider_id"]
            isOneToOne: false
            referencedRelation: "daycare_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_subsidy_program_id_fkey"
            columns: ["subsidy_program_id"]
            isOneToOne: false
            referencedRelation: "subsidy_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          conditions: Json | null
          created_at: string
          description: string | null
          id: string
          is_enabled: boolean | null
          name: string
          rollout_percentage: number | null
          target_corporations: string[] | null
          target_roles: string[] | null
          updated_at: string
        }
        Insert: {
          conditions?: Json | null
          created_at?: string
          description?: string | null
          id?: string
          is_enabled?: boolean | null
          name: string
          rollout_percentage?: number | null
          target_corporations?: string[] | null
          target_roles?: string[] | null
          updated_at?: string
        }
        Update: {
          conditions?: Json | null
          created_at?: string
          description?: string | null
          id?: string
          is_enabled?: boolean | null
          name?: string
          rollout_percentage?: number | null
          target_corporations?: string[] | null
          target_roles?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      help_articles: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          is_published: boolean | null
          tags: string[] | null
          target_roles: string[] | null
          title: string
          updated_at: string
          view_count: number | null
        }
        Insert: {
          category: string
          content: string
          created_at?: string
          id?: string
          is_published?: boolean | null
          tags?: string[] | null
          target_roles?: string[] | null
          title: string
          updated_at?: string
          view_count?: number | null
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          is_published?: boolean | null
          tags?: string[] | null
          target_roles?: string[] | null
          title?: string
          updated_at?: string
          view_count?: number | null
        }
        Relationships: []
      }
      invoices: {
        Row: {
          amount_due: number
          amount_paid: number | null
          corporation_id: string
          created_at: string
          discount_amount: number | null
          due_date: string
          id: string
          invoice_items: Json | null
          invoice_number: string
          notes: string | null
          paid_at: string | null
          payment_method: string | null
          status: string
          subscription_id: string | null
          tax_amount: number | null
        }
        Insert: {
          amount_due: number
          amount_paid?: number | null
          corporation_id: string
          created_at?: string
          discount_amount?: number | null
          due_date: string
          id?: string
          invoice_items?: Json | null
          invoice_number: string
          notes?: string | null
          paid_at?: string | null
          payment_method?: string | null
          status?: string
          subscription_id?: string | null
          tax_amount?: number | null
        }
        Update: {
          amount_due?: number
          amount_paid?: number | null
          corporation_id?: string
          created_at?: string
          discount_amount?: number | null
          due_date?: string
          id?: string
          invoice_items?: Json | null
          invoice_number?: string
          notes?: string | null
          paid_at?: string | null
          payment_method?: string | null
          status?: string
          subscription_id?: string | null
          tax_amount?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_corporation_id_fkey"
            columns: ["corporation_id"]
            isOneToOne: false
            referencedRelation: "corporations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string
          id: string
          message: string
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          created_at?: string
          id?: string
          message: string
          read?: boolean
          title: string
          type?: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string
          id?: string
          message?: string
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      onboarding_progress: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          created_at: string
          data: Json | null
          id: string
          step_id: string
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          data?: Json | null
          id?: string
          step_id: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          data?: Json | null
          id?: string
          step_id?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          billing_address: Json | null
          brand: string | null
          corporation_id: string
          created_at: string
          exp_month: number | null
          exp_year: number | null
          external_id: string | null
          id: string
          is_active: boolean | null
          is_default: boolean | null
          last_four: string | null
          type: string
        }
        Insert: {
          billing_address?: Json | null
          brand?: string | null
          corporation_id: string
          created_at?: string
          exp_month?: number | null
          exp_year?: number | null
          external_id?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          last_four?: string | null
          type: string
        }
        Update: {
          billing_address?: Json | null
          brand?: string | null
          corporation_id?: string
          created_at?: string
          exp_month?: number | null
          exp_year?: number | null
          external_id?: string | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          last_four?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_methods_corporation_id_fkey"
            columns: ["corporation_id"]
            isOneToOne: false
            referencedRelation: "corporations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          corporation_id: string | null
          created_at: string
          daycare_provider_id: string | null
          department: string | null
          email: string
          first_name: string
          id: string
          last_name: string
          onboarding_completed: boolean | null
          onboarding_step: string | null
          phone: string | null
          role: string
        }
        Insert: {
          corporation_id?: string | null
          created_at?: string
          daycare_provider_id?: string | null
          department?: string | null
          email: string
          first_name: string
          id: string
          last_name: string
          onboarding_completed?: boolean | null
          onboarding_step?: string | null
          phone?: string | null
          role: string
        }
        Update: {
          corporation_id?: string | null
          created_at?: string
          daycare_provider_id?: string | null
          department?: string | null
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          onboarding_completed?: boolean | null
          onboarding_step?: string | null
          phone?: string | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_corporation_id_fkey"
            columns: ["corporation_id"]
            isOneToOne: false
            referencedRelation: "corporations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_daycare_provider_id_fkey"
            columns: ["daycare_provider_id"]
            isOneToOne: false
            referencedRelation: "daycare_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      security_settings: {
        Row: {
          allowed_ip_ranges: string[] | null
          corporation_id: string
          created_at: string
          id: string
          lockout_duration_minutes: number | null
          login_attempt_limit: number | null
          max_concurrent_sessions: number | null
          mfa_required: boolean | null
          password_policy: Json | null
          session_timeout_minutes: number | null
          updated_at: string
        }
        Insert: {
          allowed_ip_ranges?: string[] | null
          corporation_id: string
          created_at?: string
          id?: string
          lockout_duration_minutes?: number | null
          login_attempt_limit?: number | null
          max_concurrent_sessions?: number | null
          mfa_required?: boolean | null
          password_policy?: Json | null
          session_timeout_minutes?: number | null
          updated_at?: string
        }
        Update: {
          allowed_ip_ranges?: string[] | null
          corporation_id?: string
          created_at?: string
          id?: string
          lockout_duration_minutes?: number | null
          login_attempt_limit?: number | null
          max_concurrent_sessions?: number | null
          mfa_required?: boolean | null
          password_policy?: Json | null
          session_timeout_minutes?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "security_settings_corporation_id_fkey"
            columns: ["corporation_id"]
            isOneToOne: false
            referencedRelation: "corporations"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          created_at: string
          description: string | null
          features: Json | null
          id: string
          is_active: boolean | null
          max_children: number | null
          max_employees: number | null
          max_providers: number | null
          name: string
          price_monthly: number
          price_yearly: number | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          max_children?: number | null
          max_employees?: number | null
          max_providers?: number | null
          name: string
          price_monthly: number
          price_yearly?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          max_children?: number | null
          max_employees?: number | null
          max_providers?: number | null
          name?: string
          price_monthly?: number
          price_yearly?: number | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          billing_cycle: string
          corporation_id: string
          created_at: string
          current_period_end: string
          current_period_start: string
          id: string
          plan_id: string
          status: string
          trial_end: string | null
          updated_at: string
        }
        Insert: {
          billing_cycle?: string
          corporation_id: string
          created_at?: string
          current_period_end: string
          current_period_start: string
          id?: string
          plan_id: string
          status?: string
          trial_end?: string | null
          updated_at?: string
        }
        Update: {
          billing_cycle?: string
          corporation_id?: string
          created_at?: string
          current_period_end?: string
          current_period_start?: string
          id?: string
          plan_id?: string
          status?: string
          trial_end?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_corporation_id_fkey"
            columns: ["corporation_id"]
            isOneToOne: false
            referencedRelation: "corporations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      subsidy_programs: {
        Row: {
          amount_or_percentage: number
          corporation_id: string
          created_at: string
          description: string | null
          id: string
          max_annual_benefit: number | null
          name: string
          type: string
        }
        Insert: {
          amount_or_percentage: number
          corporation_id: string
          created_at?: string
          description?: string | null
          id?: string
          max_annual_benefit?: number | null
          name: string
          type: string
        }
        Update: {
          amount_or_percentage?: number
          corporation_id?: string
          created_at?: string
          description?: string | null
          id?: string
          max_annual_benefit?: number | null
          name?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "subsidy_programs_corporation_id_fkey"
            columns: ["corporation_id"]
            isOneToOne: false
            referencedRelation: "corporations"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          id: string
          is_public: boolean | null
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_public?: boolean | null
          key: string
          updated_at?: string
          value: Json
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_public?: boolean | null
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      usage_records: {
        Row: {
          billing_period_end: string
          billing_period_start: string
          corporation_id: string
          created_at: string
          id: string
          metric_name: string
          quantity: number
          recorded_at: string
          subscription_id: string
        }
        Insert: {
          billing_period_end: string
          billing_period_start: string
          corporation_id: string
          created_at?: string
          id?: string
          metric_name: string
          quantity: number
          recorded_at: string
          subscription_id: string
        }
        Update: {
          billing_period_end?: string
          billing_period_start?: string
          corporation_id?: string
          created_at?: string
          id?: string
          metric_name?: string
          quantity?: number
          recorded_at?: string
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usage_records_corporation_id_fkey"
            columns: ["corporation_id"]
            isOneToOne: false
            referencedRelation: "corporations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usage_records_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          created_at: string
          email_notifications: Json | null
          id: string
          language: string | null
          notifications_enabled: boolean | null
          preferences: Json | null
          theme: string | null
          timezone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email_notifications?: Json | null
          id?: string
          language?: string | null
          notifications_enabled?: boolean | null
          preferences?: Json | null
          theme?: string | null
          timezone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_notifications?: Json | null
          id?: string
          language?: string | null
          notifications_enabled?: boolean | null
          preferences?: Json | null
          theme?: string | null
          timezone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_sessions: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          ip_address: unknown | null
          is_active: boolean | null
          last_activity: string | null
          session_token: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          ip_address?: unknown | null
          is_active?: boolean | null
          last_activity?: string | null
          session_token: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          ip_address?: unknown | null
          is_active?: boolean | null
          last_activity?: string | null
          session_token?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_tutorials: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          created_at: string
          id: string
          progress_data: Json | null
          tutorial_id: string
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          id?: string
          progress_data?: Json | null
          tutorial_id: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string
          id?: string
          progress_data?: Json | null
          tutorial_id?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_api_key: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      log_audit_event: {
        Args: {
          p_action: string
          p_details?: Json
          p_ip_address?: unknown
          p_resource_id?: string
          p_resource_type: string
          p_user_agent?: string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

// Additional type exports for convenience
export type Profile = Tables<'profiles'>
export type Child = Tables<'children'>
export type DaycareProvider = Tables<'daycare_providers'>
export type Corporation = Tables<'corporations'>
export type SubsidyProgram = Tables<'subsidy_programs'>
export type Enrollment = Tables<'enrollments'>
export type Communication = Tables<'communications'>
export type Notification = Tables<'notifications'>
export type SubscriptionPlan = Tables<'subscription_plans'>
export type Subscription = Tables<'subscriptions'>
export type Invoice = Tables<'invoices'>
export type ApiKey = Tables<'api_keys'>
export type AuditLog = Tables<'audit_logs'>
export type SecuritySettings = Tables<'security_settings'>
export type SystemSetting = Tables<'system_settings'>
export type FeatureFlag = Tables<'feature_flags'>
export type EmailTemplate = Tables<'email_templates'>
export type UserPreferences = Tables<'user_preferences'>
export type HelpArticle = Tables<'help_articles'>

// Extended types with relationships
export interface CommunicationWithSenderRecipientChildProvider extends Communication {
  sender?: Profile
  recipient?: Profile
  child?: Child
  daycare_provider?: DaycareProvider
}

export interface EnrollmentWithChildAndProvider extends Enrollment {
  child?: Child
  daycare_provider?: DaycareProvider
  subsidy_program?: SubsidyProgram
}