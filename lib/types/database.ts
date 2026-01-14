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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      academic_years: {
        Row: {
          created_at: string | null
          end_date: string
          id: string
          is_current: boolean | null
          label: string
          start_date: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          end_date: string
          id?: string
          is_current?: boolean | null
          label: string
          start_date: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          end_date?: string
          id?: string
          is_current?: boolean | null
          label?: string
          start_date?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      activity_logs: {
        Row: {
          action: Database["public"]["Enums"]["activity_type"]
          created_at: string | null
          department_id: string | null
          description: string | null
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: unknown
          metadata: Json | null
          new_values: Json | null
          old_values: Json | null
          task_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: Database["public"]["Enums"]["activity_type"]
          created_at?: string | null
          department_id?: string | null
          description?: string | null
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          task_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: Database["public"]["Enums"]["activity_type"]
          created_at?: string | null
          department_id?: string | null
          description?: string | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          task_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "v_department_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string | null
          id: string
          ip_address: unknown
          new_data: Json | null
          old_data: Json | null
          resource_id: string | null
          resource_type: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          ip_address?: unknown
          new_data?: Json | null
          old_data?: Json | null
          resource_id?: string | null
          resource_type: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          ip_address?: unknown
          new_data?: Json | null
          old_data?: Json | null
          resource_id?: string | null
          resource_type?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      batches: {
        Row: {
          created_at: string | null
          current_year: number
          department_id: string
          id: string
          is_active: boolean | null
          total_students: number | null
          updated_at: string | null
          year: number
        }
        Insert: {
          created_at?: string | null
          current_year: number
          department_id: string
          id?: string
          is_active?: boolean | null
          total_students?: number | null
          updated_at?: string | null
          year: number
        }
        Update: {
          created_at?: string | null
          current_year?: number
          department_id?: string
          id?: string
          is_active?: boolean | null
          total_students?: number | null
          updated_at?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "batches_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batches_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "v_department_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_members: {
        Row: {
          channel_id: string
          id: string
          is_muted: boolean | null
          joined_at: string | null
          last_read_at: string | null
          role: string | null
          user_id: string
        }
        Insert: {
          channel_id: string
          id?: string
          is_muted?: boolean | null
          joined_at?: string | null
          last_read_at?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          channel_id?: string
          id?: string
          is_muted?: boolean | null
          joined_at?: string | null
          last_read_at?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_members_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "chat_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_channels: {
        Row: {
          created_at: string | null
          created_by: string | null
          department_id: string | null
          description: string | null
          id: string
          is_archived: boolean | null
          is_direct: boolean | null
          name: string
          type: Database["public"]["Enums"]["channel_type"]
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          department_id?: string | null
          description?: string | null
          id?: string
          is_archived?: boolean | null
          is_direct?: boolean | null
          name: string
          type?: Database["public"]["Enums"]["channel_type"]
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          department_id?: string | null
          description?: string | null
          id?: string
          is_archived?: boolean | null
          is_direct?: boolean | null
          name?: string
          type?: Database["public"]["Enums"]["channel_type"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_channels_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_channels_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_channels_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_channels_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "v_department_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      comment_mentions: {
        Row: {
          comment_id: string
          user_id: string
        }
        Insert: {
          comment_id: string
          user_id: string
        }
        Update: {
          comment_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comment_mentions_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "task_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_mentions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_mentions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      comment_reactions: {
        Row: {
          comment_id: string
          created_at: string | null
          emoji: string
          id: string
          user_id: string
        }
        Insert: {
          comment_id: string
          created_at?: string | null
          emoji: string
          id?: string
          user_id: string
        }
        Update: {
          comment_id?: string
          created_at?: string | null
          emoji?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comment_reactions_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "task_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          code: Database["public"]["Enums"]["department_code"]
          color: string | null
          created_at: string | null
          description: string | null
          email: string | null
          faculty_id: string | null
          full_name: string | null
          head_id: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          lecturer_count: number | null
          location: string | null
          name: string
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          code: Database["public"]["Enums"]["department_code"]
          color?: string | null
          created_at?: string | null
          description?: string | null
          email?: string | null
          faculty_id?: string | null
          full_name?: string | null
          head_id?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          lecturer_count?: number | null
          location?: string | null
          name: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          code?: Database["public"]["Enums"]["department_code"]
          color?: string | null
          created_at?: string | null
          description?: string | null
          email?: string | null
          faculty_id?: string | null
          full_name?: string | null
          head_id?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          lecturer_count?: number | null
          location?: string | null
          name?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "departments_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_department_head"
            columns: ["head_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_department_head"
            columns: ["head_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      email_verifications: {
        Row: {
          attempts: number | null
          created_at: string | null
          email: string
          expires_at: string
          id: string
          max_attempts: number | null
          token: string
          token_hash: string
          user_id: string
          verified_at: string | null
        }
        Insert: {
          attempts?: number | null
          created_at?: string | null
          email: string
          expires_at: string
          id?: string
          max_attempts?: number | null
          token: string
          token_hash: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string | null
          email?: string
          expires_at?: string
          id?: string
          max_attempts?: number | null
          token?: string
          token_hash?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_verifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_verifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      faculties: {
        Row: {
          address: string | null
          code: string
          created_at: string | null
          description: string | null
          email: string | null
          full_name: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          phone: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          address?: string | null
          code: string
          created_at?: string | null
          description?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          phone?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          code?: string
          created_at?: string | null
          description?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          phone?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      file_uploads: {
        Row: {
          checksum: string | null
          created_at: string | null
          deleted_at: string | null
          entity_id: string | null
          entity_type: string | null
          file_name: string
          file_path: string
          file_size: number
          file_url: string | null
          id: string
          is_public: boolean | null
          mime_type: string
          original_name: string
          uploaded_by: string
        }
        Insert: {
          checksum?: string | null
          created_at?: string | null
          deleted_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          file_name: string
          file_path: string
          file_size: number
          file_url?: string | null
          id?: string
          is_public?: boolean | null
          mime_type: string
          original_name: string
          uploaded_by: string
        }
        Update: {
          checksum?: string | null
          created_at?: string | null
          deleted_at?: string | null
          entity_id?: string | null
          entity_type?: string | null
          file_name?: string
          file_path?: string
          file_size?: number
          file_url?: string | null
          id?: string
          is_public?: boolean | null
          mime_type?: string
          original_name?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "file_uploads_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "file_uploads_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      kpi_snapshots: {
        Row: {
          active_users: number | null
          avg_completion_time_hours: number | null
          avg_tasks_per_user: number | null
          completed_tasks: number | null
          completion_rate: number | null
          created_at: string | null
          department_id: string | null
          id: string
          in_progress_tasks: number | null
          on_time_completion_rate: number | null
          overdue_tasks: number | null
          pending_tasks: number | null
          snapshot_date: string
          total_tasks: number | null
          total_users: number | null
        }
        Insert: {
          active_users?: number | null
          avg_completion_time_hours?: number | null
          avg_tasks_per_user?: number | null
          completed_tasks?: number | null
          completion_rate?: number | null
          created_at?: string | null
          department_id?: string | null
          id?: string
          in_progress_tasks?: number | null
          on_time_completion_rate?: number | null
          overdue_tasks?: number | null
          pending_tasks?: number | null
          snapshot_date: string
          total_tasks?: number | null
          total_users?: number | null
        }
        Update: {
          active_users?: number | null
          avg_completion_time_hours?: number | null
          avg_tasks_per_user?: number | null
          completed_tasks?: number | null
          completion_rate?: number | null
          created_at?: string | null
          department_id?: string | null
          id?: string
          in_progress_tasks?: number | null
          on_time_completion_rate?: number | null
          overdue_tasks?: number | null
          pending_tasks?: number | null
          snapshot_date?: string
          total_tasks?: number | null
          total_users?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "kpi_snapshots_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kpi_snapshots_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "v_department_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      labels: {
        Row: {
          color: string
          created_at: string | null
          created_by: string | null
          department_id: string | null
          id: string
          name: string
        }
        Insert: {
          color: string
          created_at?: string | null
          created_by?: string | null
          department_id?: string | null
          id?: string
          name: string
        }
        Update: {
          color?: string
          created_at?: string | null
          created_by?: string | null
          department_id?: string | null
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "labels_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "labels_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "labels_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "labels_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "v_department_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      message_mentions: {
        Row: {
          message_id: string
          user_id: string
        }
        Insert: {
          message_id: string
          user_id: string
        }
        Update: {
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_mentions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_mentions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_mentions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reactions: {
        Row: {
          created_at: string | null
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachments: Json | null
          channel_id: string
          content: string
          created_at: string | null
          deleted_at: string | null
          edited_at: string | null
          id: string
          is_edited: boolean | null
          is_pinned: boolean | null
          parent_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          attachments?: Json | null
          channel_id: string
          content: string
          created_at?: string | null
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          is_edited?: boolean | null
          is_pinned?: boolean | null
          parent_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          attachments?: Json | null
          channel_id?: string
          content?: string
          created_at?: string | null
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          is_edited?: boolean | null
          is_pinned?: boolean | null
          parent_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "chat_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          created_at: string | null
          email_daily_summary: boolean | null
          email_deadline_reminder: boolean | null
          email_task_assigned: boolean | null
          email_weekly_digest: boolean | null
          id: string
          in_app_chat_message: boolean | null
          in_app_comment_mention: boolean | null
          in_app_deadline_reminder: boolean | null
          in_app_task_assigned: boolean | null
          in_app_task_completed: boolean | null
          in_app_task_updated: boolean | null
          quiet_hours_enabled: boolean | null
          quiet_hours_end: string | null
          quiet_hours_start: string | null
          reminder_hours: number[] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          email_daily_summary?: boolean | null
          email_deadline_reminder?: boolean | null
          email_task_assigned?: boolean | null
          email_weekly_digest?: boolean | null
          id?: string
          in_app_chat_message?: boolean | null
          in_app_comment_mention?: boolean | null
          in_app_deadline_reminder?: boolean | null
          in_app_task_assigned?: boolean | null
          in_app_task_completed?: boolean | null
          in_app_task_updated?: boolean | null
          quiet_hours_enabled?: boolean | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          reminder_hours?: number[] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          email_daily_summary?: boolean | null
          email_deadline_reminder?: boolean | null
          email_task_assigned?: boolean | null
          email_weekly_digest?: boolean | null
          id?: string
          in_app_chat_message?: boolean | null
          in_app_comment_mention?: boolean | null
          in_app_deadline_reminder?: boolean | null
          in_app_task_assigned?: boolean | null
          in_app_task_completed?: boolean | null
          in_app_task_updated?: boolean | null
          quiet_hours_enabled?: boolean | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          reminder_hours?: number[] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_url: string | null
          actor_id: string | null
          channel_id: string | null
          created_at: string | null
          email_sent: boolean | null
          email_sent_at: string | null
          id: string
          is_read: boolean | null
          message: string
          read_at: string | null
          task_id: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          action_url?: string | null
          actor_id?: string | null
          channel_id?: string | null
          created_at?: string | null
          email_sent?: boolean | null
          email_sent_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          read_at?: string | null
          task_id?: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          action_url?: string | null
          actor_id?: string | null
          channel_id?: string | null
          created_at?: string | null
          email_sent?: boolean | null
          email_sent_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          read_at?: string | null
          task_id?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "chat_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      report_schedules: {
        Row: {
          created_at: string | null
          day_of_month: number | null
          day_of_week: number | null
          frequency: string
          id: string
          is_active: boolean | null
          last_sent_at: string | null
          next_run_at: string | null
          recipients: string[]
          report_id: string
          time_of_day: string
        }
        Insert: {
          created_at?: string | null
          day_of_month?: number | null
          day_of_week?: number | null
          frequency: string
          id?: string
          is_active?: boolean | null
          last_sent_at?: string | null
          next_run_at?: string | null
          recipients: string[]
          report_id: string
          time_of_day: string
        }
        Update: {
          created_at?: string | null
          day_of_month?: number | null
          day_of_week?: number | null
          frequency?: string
          id?: string
          is_active?: boolean | null
          last_sent_at?: string | null
          next_run_at?: string | null
          recipients?: string[]
          report_id?: string
          time_of_day?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_schedules_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "saved_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_reports: {
        Row: {
          created_at: string | null
          created_by: string
          description: string | null
          filters: Json
          id: string
          is_public: boolean | null
          last_run_at: string | null
          name: string
          report_type: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by: string
          description?: string | null
          filters: Json
          id?: string
          is_public?: boolean | null
          last_run_at?: string | null
          name: string
          report_type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string
          description?: string | null
          filters?: Json
          id?: string
          is_public?: boolean | null
          last_run_at?: string | null
          name?: string
          report_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "saved_reports_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_reports_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      semesters: {
        Row: {
          academic_year_id: string
          created_at: string | null
          end_date: string
          id: string
          is_current: boolean | null
          name: string | null
          number: number
          start_date: string
          updated_at: string | null
        }
        Insert: {
          academic_year_id: string
          created_at?: string | null
          end_date: string
          id?: string
          is_current?: boolean | null
          name?: string | null
          number: number
          start_date: string
          updated_at?: string | null
        }
        Update: {
          academic_year_id?: string
          created_at?: string | null
          end_date?: string
          id?: string
          is_current?: boolean | null
          name?: string | null
          number?: number
          start_date?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "semesters_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      subject_batches: {
        Row: {
          batch_id: string
          subject_id: string
        }
        Insert: {
          batch_id: string
          subject_id: string
        }
        Update: {
          batch_id?: string
          subject_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subject_batches_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subject_batches_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      subject_lecturers: {
        Row: {
          created_at: string | null
          id: string
          is_coordinator: boolean | null
          semester_id: string | null
          subject_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_coordinator?: boolean | null
          semester_id?: string | null
          subject_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_coordinator?: boolean | null
          semester_id?: string | null
          subject_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subject_lecturers_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subject_lecturers_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subject_lecturers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subject_lecturers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      subject_semesters: {
        Row: {
          semester_id: string
          subject_id: string
        }
        Insert: {
          semester_id: string
          subject_id: string
        }
        Update: {
          semester_id?: string
          subject_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subject_semesters_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subject_semesters_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          code: string
          created_at: string | null
          credits: number
          department_id: string
          description: string | null
          hours_per_week: number | null
          id: string
          is_active: boolean | null
          name: string
          target_year: number | null
          type: Database["public"]["Enums"]["subject_type"]
          updated_at: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          credits: number
          department_id: string
          description?: string | null
          hours_per_week?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          target_year?: number | null
          type?: Database["public"]["Enums"]["subject_type"]
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          credits?: number
          department_id?: string
          description?: string | null
          hours_per_week?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          target_year?: number | null
          type?: Database["public"]["Enums"]["subject_type"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subjects_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subjects_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "v_department_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      subtasks: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          completed_by: string | null
          completion_comment: string | null
          created_at: string | null
          description: string | null
          due_date: string | null
          id: string
          is_completed: boolean | null
          order_index: number | null
          task_id: string
          title: string
          updated_at: string | null
        }
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          completed_by?: string | null
          completion_comment?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          is_completed?: boolean | null
          order_index?: number | null
          task_id: string
          title: string
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          completed_by?: string | null
          completion_comment?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          is_completed?: boolean | null
          order_index?: number | null
          task_id?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subtasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subtasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subtasks_completed_by_fkey"
            columns: ["completed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subtasks_completed_by_fkey"
            columns: ["completed_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subtasks_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subtasks_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_overview"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          is_public: boolean | null
          key: string
          updated_at: string | null
          updated_by: string | null
          value: Json
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value: Json
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: Json
        }
        Relationships: [
          {
            foreignKeyName: "system_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "system_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      task_assignees: {
        Row: {
          acknowledged_at: string | null
          assigned_at: string | null
          assigned_by: string | null
          can_delegate: boolean | null
          chain_depth: number | null
          completed_at: string | null
          delegation_note: string | null
          delegation_type: Database["public"]["Enums"]["delegation_type"] | null
          id: string
          individual_progress: number | null
          parent_assignment_id: string | null
          started_at: string | null
          status: Database["public"]["Enums"]["assignment_status"] | null
          task_id: string
          user_id: string
        }
        Insert: {
          acknowledged_at?: string | null
          assigned_at?: string | null
          assigned_by?: string | null
          can_delegate?: boolean | null
          chain_depth?: number | null
          completed_at?: string | null
          delegation_note?: string | null
          delegation_type?:
            | Database["public"]["Enums"]["delegation_type"]
            | null
          id?: string
          individual_progress?: number | null
          parent_assignment_id?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["assignment_status"] | null
          task_id: string
          user_id: string
        }
        Update: {
          acknowledged_at?: string | null
          assigned_at?: string | null
          assigned_by?: string | null
          can_delegate?: boolean | null
          chain_depth?: number | null
          completed_at?: string | null
          delegation_note?: string | null
          delegation_type?:
            | Database["public"]["Enums"]["delegation_type"]
            | null
          id?: string
          individual_progress?: number | null
          parent_assignment_id?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["assignment_status"] | null
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_assignees_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_assignees_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_assignees_parent_assignment_id_fkey"
            columns: ["parent_assignment_id"]
            isOneToOne: false
            referencedRelation: "task_assignees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_assignees_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_assignees_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_assignees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_assignees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      task_attachments: {
        Row: {
          added_by: string | null
          created_at: string | null
          file_id: string
          id: string
          task_id: string
        }
        Insert: {
          added_by?: string | null
          created_at?: string | null
          file_id: string
          id?: string
          task_id: string
        }
        Update: {
          added_by?: string | null
          created_at?: string | null
          file_id?: string
          id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_attachments_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_attachments_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_attachments_file_id_fkey"
            columns: ["file_id"]
            isOneToOne: false
            referencedRelation: "file_uploads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_attachments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_attachments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_overview"
            referencedColumns: ["id"]
          },
        ]
      }
      task_categories: {
        Row: {
          checklist_count: number | null
          code: string
          color: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          display_order: number | null
          icon: string | null
          id: string
          is_active: boolean | null
          is_system: boolean | null
          name: string
          requires_academic_context: boolean | null
          task_count: number | null
          updated_at: string | null
        }
        Insert: {
          checklist_count?: number | null
          code: string
          color?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          is_system?: boolean | null
          name: string
          requires_academic_context?: boolean | null
          task_count?: number | null
          updated_at?: string | null
        }
        Update: {
          checklist_count?: number | null
          code?: string
          color?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          is_system?: boolean | null
          name?: string
          requires_academic_context?: boolean | null
          task_count?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_categories_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_categories_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      task_comments: {
        Row: {
          content: string
          created_at: string | null
          deleted_at: string | null
          edited_at: string | null
          id: string
          is_edited: boolean | null
          parent_id: string | null
          task_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          is_edited?: boolean | null
          parent_id?: string | null
          task_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          is_edited?: boolean | null
          parent_id?: string | null
          task_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "task_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_comments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_comments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      task_delay_requests: {
        Row: {
          additional_notes: string | null
          created_at: string | null
          id: string
          original_due_date: string
          reason: string
          requested_by: string
          requested_due_date: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["delay_status"] | null
          task_id: string
          updated_at: string | null
        }
        Insert: {
          additional_notes?: string | null
          created_at?: string | null
          id?: string
          original_due_date: string
          reason: string
          requested_by: string
          requested_due_date: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["delay_status"] | null
          task_id: string
          updated_at?: string | null
        }
        Update: {
          additional_notes?: string | null
          created_at?: string | null
          id?: string
          original_due_date?: string
          reason?: string
          requested_by?: string
          requested_due_date?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["delay_status"] | null
          task_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_delay_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_delay_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_delay_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_delay_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_delay_requests_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_delay_requests_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_overview"
            referencedColumns: ["id"]
          },
        ]
      }
      task_labels: {
        Row: {
          added_at: string | null
          label_id: string
          task_id: string
        }
        Insert: {
          added_at?: string | null
          label_id: string
          task_id: string
        }
        Update: {
          added_at?: string | null
          label_id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_labels_label_id_fkey"
            columns: ["label_id"]
            isOneToOne: false
            referencedRelation: "labels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_labels_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_labels_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_overview"
            referencedColumns: ["id"]
          },
        ]
      }
      task_questions: {
        Row: {
          created_at: string | null
          id: string
          is_required: boolean | null
          options: Json | null
          order_index: number | null
          question_text: string
          question_type: Database["public"]["Enums"]["question_type"]
          task_id: string
          template_question_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_required?: boolean | null
          options?: Json | null
          order_index?: number | null
          question_text: string
          question_type?: Database["public"]["Enums"]["question_type"]
          task_id: string
          template_question_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_required?: boolean | null
          options?: Json | null
          order_index?: number | null
          question_text?: string
          question_type?: Database["public"]["Enums"]["question_type"]
          task_id?: string
          template_question_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_questions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_questions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_questions_template_question_id_fkey"
            columns: ["template_question_id"]
            isOneToOne: false
            referencedRelation: "template_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      task_responses: {
        Row: {
          created_at: string | null
          id: string
          question_id: string
          response_metadata: Json | null
          response_value: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          question_id: string
          response_metadata?: Json | null
          response_value: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          question_id?: string
          response_metadata?: Json | null
          response_value?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_responses_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "task_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      task_templates: {
        Row: {
          category_id: string | null
          created_at: string | null
          created_by: string | null
          default_priority: Database["public"]["Enums"]["task_priority"] | null
          department_id: string | null
          description: string | null
          estimated_hours: number | null
          id: string
          is_active: boolean | null
          name: string
          updated_at: string | null
          usage_count: number | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string | null
          created_by?: string | null
          default_priority?: Database["public"]["Enums"]["task_priority"] | null
          department_id?: string | null
          description?: string | null
          estimated_hours?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          updated_at?: string | null
          usage_count?: number | null
        }
        Update: {
          category_id?: string | null
          created_at?: string | null
          created_by?: string | null
          default_priority?: Database["public"]["Enums"]["task_priority"] | null
          department_id?: string | null
          description?: string | null
          estimated_hours?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string | null
          usage_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "task_templates_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "task_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_templates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_templates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_templates_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_templates_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "v_department_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          academic_year_id: string | null
          actual_hours: number | null
          batch_id: string | null
          category_id: string | null
          completed_at: string | null
          created_at: string | null
          created_by: string
          delay_count: number | null
          deleted_at: string | null
          department_id: string
          description: string | null
          due_date: string
          estimated_hours: number | null
          id: string
          is_delayed: boolean | null
          labels: string[] | null
          original_due_date: string | null
          priority: Database["public"]["Enums"]["task_priority"]
          progress_percentage: number | null
          semester_id: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["task_status"]
          subject_id: string | null
          template_id: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          academic_year_id?: string | null
          actual_hours?: number | null
          batch_id?: string | null
          category_id?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by: string
          delay_count?: number | null
          deleted_at?: string | null
          department_id: string
          description?: string | null
          due_date: string
          estimated_hours?: number | null
          id?: string
          is_delayed?: boolean | null
          labels?: string[] | null
          original_due_date?: string | null
          priority?: Database["public"]["Enums"]["task_priority"]
          progress_percentage?: number | null
          semester_id?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["task_status"]
          subject_id?: string | null
          template_id?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          academic_year_id?: string | null
          actual_hours?: number | null
          batch_id?: string | null
          category_id?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by?: string
          delay_count?: number | null
          deleted_at?: string | null
          department_id?: string
          description?: string | null
          due_date?: string
          estimated_hours?: number | null
          id?: string
          is_delayed?: boolean | null
          labels?: string[] | null
          original_due_date?: string | null
          priority?: Database["public"]["Enums"]["task_priority"]
          progress_percentage?: number | null
          semester_id?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["task_status"]
          subject_id?: string | null
          template_id?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "task_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "v_department_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_semester_id_fkey"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "task_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      template_questions: {
        Row: {
          created_at: string | null
          help_text: string | null
          id: string
          is_required: boolean | null
          options: Json | null
          order_index: number | null
          placeholder: string | null
          question_text: string
          question_type: Database["public"]["Enums"]["question_type"]
          template_id: string
          updated_at: string | null
          validation_rules: Json | null
        }
        Insert: {
          created_at?: string | null
          help_text?: string | null
          id?: string
          is_required?: boolean | null
          options?: Json | null
          order_index?: number | null
          placeholder?: string | null
          question_text: string
          question_type?: Database["public"]["Enums"]["question_type"]
          template_id: string
          updated_at?: string | null
          validation_rules?: Json | null
        }
        Update: {
          created_at?: string | null
          help_text?: string | null
          id?: string
          is_required?: boolean | null
          options?: Json | null
          order_index?: number | null
          placeholder?: string | null
          question_text?: string
          question_type?: Database["public"]["Enums"]["question_type"]
          template_id?: string
          updated_at?: string | null
          validation_rules?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "template_questions_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "task_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      template_subtasks: {
        Row: {
          created_at: string | null
          description: string | null
          due_offset_days: number | null
          id: string
          order_index: number | null
          template_id: string
          title: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          due_offset_days?: number | null
          id?: string
          order_index?: number | null
          template_id: string
          title: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          due_offset_days?: number | null
          id?: string
          order_index?: number | null
          template_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "template_subtasks_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "task_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      user_sessions: {
        Row: {
          created_at: string | null
          device_info: Json | null
          expires_at: string
          id: string
          ip_address: unknown
          is_active: boolean | null
          last_activity_at: string | null
          refresh_token_hash: string | null
          token_hash: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          device_info?: Json | null
          expires_at: string
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity_at?: string | null
          refresh_token_hash?: string | null
          token_hash: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          device_info?: Json | null
          expires_at?: string
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity_at?: string | null
          refresh_token_hash?: string | null
          token_hash?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          address: string | null
          avatar_url: string | null
          created_at: string | null
          created_by: string | null
          deleted_at: string | null
          department_id: string
          email: string
          email_verified_at: string | null
          employee_id: string | null
          first_name: string
          full_name: string | null
          id: string
          is_active: boolean | null
          is_email_verified: boolean | null
          joined_date: string | null
          last_login_at: string | null
          last_name: string
          lecturer_type: Database["public"]["Enums"]["lecturer_type"] | null
          login_count: number | null
          password_changed_at: string | null
          password_hash: string
          password_reset_expires: string | null
          password_reset_token: string | null
          phone: string | null
          preferences: Json | null
          qualifications: string[] | null
          role: Database["public"]["Enums"]["user_role"]
          specialization: string | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          avatar_url?: string | null
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          department_id: string
          email: string
          email_verified_at?: string | null
          employee_id?: string | null
          first_name: string
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          is_email_verified?: boolean | null
          joined_date?: string | null
          last_login_at?: string | null
          last_name: string
          lecturer_type?: Database["public"]["Enums"]["lecturer_type"] | null
          login_count?: number | null
          password_changed_at?: string | null
          password_hash: string
          password_reset_expires?: string | null
          password_reset_token?: string | null
          phone?: string | null
          preferences?: Json | null
          qualifications?: string[] | null
          role?: Database["public"]["Enums"]["user_role"]
          specialization?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          created_at?: string | null
          created_by?: string | null
          deleted_at?: string | null
          department_id?: string
          email?: string
          email_verified_at?: string | null
          employee_id?: string | null
          first_name?: string
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          is_email_verified?: boolean | null
          joined_date?: string | null
          last_login_at?: string | null
          last_name?: string
          lecturer_type?: Database["public"]["Enums"]["lecturer_type"] | null
          login_count?: number | null
          password_changed_at?: string | null
          password_hash?: string
          password_reset_expires?: string | null
          password_reset_token?: string | null
          phone?: string | null
          preferences?: Json | null
          qualifications?: string[] | null
          role?: Database["public"]["Enums"]["user_role"]
          specialization?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "v_department_summary"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_department_summary: {
        Row: {
          active_tasks: number | null
          code: Database["public"]["Enums"]["department_code"] | null
          color: string | null
          completed_tasks: number | null
          completion_rate: number | null
          full_name: string | null
          head_id: string | null
          head_name: string | null
          id: string | null
          lecturer_count: number | null
          name: string | null
          overdue_tasks: number | null
          total_tasks: number | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_department_head"
            columns: ["head_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_department_head"
            columns: ["head_id"]
            isOneToOne: false
            referencedRelation: "v_user_summary"
            referencedColumns: ["id"]
          },
        ]
      }
      v_task_overview: {
        Row: {
          academic_year: string | null
          assignee_ids: string[] | null
          assignee_names: string[] | null
          batch_year: number | null
          category_color: string | null
          category_name: string | null
          comment_count: number | null
          completed_at: string | null
          completed_subtasks: number | null
          created_at: string | null
          created_by_name: string | null
          delay_count: number | null
          department_code: Database["public"]["Enums"]["department_code"] | null
          department_name: string | null
          description: string | null
          due_date: string | null
          id: string | null
          is_delayed: boolean | null
          priority: Database["public"]["Enums"]["task_priority"] | null
          progress_percentage: number | null
          semester: number | null
          status: Database["public"]["Enums"]["task_status"] | null
          subject_code: string | null
          subject_name: string | null
          subtask_count: number | null
          title: string | null
        }
        Relationships: []
      }
      v_user_summary: {
        Row: {
          active_tasks: number | null
          assigned_tasks: number | null
          avatar_url: string | null
          completed_tasks: number | null
          department_code: Database["public"]["Enums"]["department_code"] | null
          department_name: string | null
          email: string | null
          employee_id: string | null
          first_name: string | null
          full_name: string | null
          id: string | null
          is_active: boolean | null
          last_login_at: string | null
          last_name: string | null
          lecturer_type: Database["public"]["Enums"]["lecturer_type"] | null
          overdue_tasks: number | null
          role: Database["public"]["Enums"]["user_role"] | null
        }
        Relationships: []
      }
    }
    Functions: {
      mark_overdue_tasks: { Args: never; Returns: undefined }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      activity_type:
        | "task_created"
        | "task_updated"
        | "task_completed"
        | "task_deleted"
        | "task_assigned"
        | "task_unassigned"
        | "comment_added"
        | "file_uploaded"
        | "user_mentioned"
        | "deadline_approaching"
        | "status_changed"
        | "progress_updated"
        | "user_created"
        | "user_updated"
        | "user_deleted"
        | "login"
        | "logout"
      assignment_status:
        | "pending"
        | "accepted"
        | "delegated"
        | "in_progress"
        | "completed"
        | "rejected"
      channel_type: "department" | "project" | "announcement" | "direct"
      delay_status: "pending" | "approved" | "rejected"
      delegation_type: "full" | "partial" | "supervision"
      department_code: "IT" | "MTT" | "BPT" | "FDT" | "EET"
      lecturer_type: "senior" | "junior" | "temporary" | "demonstrator"
      notification_type:
        | "mention"
        | "assignment"
        | "deadline"
        | "comment"
        | "update"
        | "system"
        | "task_created"
        | "task_completed"
        | "task_overdue"
        | "delay_request"
        | "delay_approved"
        | "delay_rejected"
      question_type:
        | "text"
        | "number"
        | "percentage"
        | "yes_no"
        | "select"
        | "date"
        | "file"
      subject_type: "compulsory" | "optional" | "elective"
      task_priority: "low" | "medium" | "high" | "urgent"
      task_status:
        | "pending"
        | "in_progress"
        | "in_review"
        | "completed"
        | "overdue"
        | "cancelled"
      user_role:
        | "super_admin"
        | "admin"
        | "staff_admin"
        | "project_leader"
        | "team_member"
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
    Enums: {
      activity_type: [
        "task_created",
        "task_updated",
        "task_completed",
        "task_deleted",
        "task_assigned",
        "task_unassigned",
        "comment_added",
        "file_uploaded",
        "user_mentioned",
        "deadline_approaching",
        "status_changed",
        "progress_updated",
        "user_created",
        "user_updated",
        "user_deleted",
        "login",
        "logout",
      ],
      assignment_status: [
        "pending",
        "accepted",
        "delegated",
        "in_progress",
        "completed",
        "rejected",
      ],
      channel_type: ["department", "project", "announcement", "direct"],
      delay_status: ["pending", "approved", "rejected"],
      delegation_type: ["full", "partial", "supervision"],
      department_code: ["IT", "MTT", "BPT", "FDT", "EET"],
      lecturer_type: ["senior", "junior", "temporary", "demonstrator"],
      notification_type: [
        "mention",
        "assignment",
        "deadline",
        "comment",
        "update",
        "system",
        "task_created",
        "task_completed",
        "task_overdue",
        "delay_request",
        "delay_approved",
        "delay_rejected",
      ],
      question_type: [
        "text",
        "number",
        "percentage",
        "yes_no",
        "select",
        "date",
        "file",
      ],
      subject_type: ["compulsory", "optional", "elective"],
      task_priority: ["low", "medium", "high", "urgent"],
      task_status: [
        "pending",
        "in_progress",
        "in_review",
        "completed",
        "overdue",
        "cancelled",
      ],
      user_role: [
        "super_admin",
        "admin",
        "staff_admin",
        "project_leader",
        "team_member",
      ],
    },
  },
} as const
