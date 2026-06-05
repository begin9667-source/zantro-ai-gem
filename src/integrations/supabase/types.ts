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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          ip_address: string | null
          metadata: Json | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      admin_audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          diff: Json | null
          id: string
          ip_address: string | null
          target_id: string | null
          target_table: string | null
          user_agent: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          diff?: Json | null
          id?: string
          ip_address?: string | null
          target_id?: string | null
          target_table?: string | null
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          diff?: Json | null
          id?: string
          ip_address?: string | null
          target_id?: string | null
          target_table?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      ai_verification_logs: {
        Row: {
          confidence: number | null
          created_at: string
          decision: string | null
          duration_ms: number | null
          extracted: Json | null
          id: string
          model: string | null
          order_id: string | null
          payment_id: string | null
          prompt: string | null
          raw_response: Json | null
        }
        Insert: {
          confidence?: number | null
          created_at?: string
          decision?: string | null
          duration_ms?: number | null
          extracted?: Json | null
          id?: string
          model?: string | null
          order_id?: string | null
          payment_id?: string | null
          prompt?: string | null
          raw_response?: Json | null
        }
        Update: {
          confidence?: number | null
          created_at?: string
          decision?: string | null
          duration_ms?: number | null
          extracted?: Json | null
          id?: string
          model?: string | null
          order_id?: string | null
          payment_id?: string | null
          prompt?: string | null
          raw_response?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_verification_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_verification_logs_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          banner_url: string | null
          body_en: string | null
          body_my: string | null
          created_at: string
          ends_at: string | null
          id: string
          is_active: boolean
          starts_at: string | null
          title_en: string
          title_my: string
        }
        Insert: {
          banner_url?: string | null
          body_en?: string | null
          body_my?: string | null
          created_at?: string
          ends_at?: string | null
          id?: string
          is_active?: boolean
          starts_at?: string | null
          title_en: string
          title_my: string
        }
        Update: {
          banner_url?: string | null
          body_en?: string | null
          body_my?: string | null
          created_at?: string
          ends_at?: string | null
          id?: string
          is_active?: boolean
          starts_at?: string | null
          title_en?: string
          title_my?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          code: string | null
          created_at: string
          description_en: string | null
          description_my: string | null
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name_en: string
          name_my: string
          slug: string
          sort_order: number
        }
        Insert: {
          code?: string | null
          created_at?: string
          description_en?: string | null
          description_my?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name_en: string
          name_my: string
          slug: string
          sort_order?: number
        }
        Update: {
          code?: string | null
          created_at?: string
          description_en?: string | null
          description_my?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name_en?: string
          name_my?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      category_counters: {
        Row: {
          code: string
          last_value: number
        }
        Insert: {
          code: string
          last_value?: number
        }
        Update: {
          code?: string
          last_value?: number
        }
        Relationships: []
      }
      coin_redemptions: {
        Row: {
          coins_spent: number
          created_at: string
          discount_percent: number | null
          id: string
          product_id: string | null
          redemption_kind: string
          status: string
          user_id: string
        }
        Insert: {
          coins_spent: number
          created_at?: string
          discount_percent?: number | null
          id?: string
          product_id?: string | null
          redemption_kind: string
          status?: string
          user_id: string
        }
        Update: {
          coins_spent?: number
          created_at?: string
          discount_percent?: number | null
          id?: string
          product_id?: string | null
          redemption_kind?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coin_redemptions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      coin_transactions: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          id: string
          kind: string
          reference_id: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          description?: string | null
          id?: string
          kind: string
          reference_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          id?: string
          kind?: string
          reference_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      coin_wallets: {
        Row: {
          balance: number
          created_at: string
          daily_streak: number
          last_daily_claim_at: string | null
          lifetime_earned: number
          lifetime_spent: number
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          created_at?: string
          daily_streak?: number
          last_daily_claim_at?: string | null
          lifetime_earned?: number
          lifetime_spent?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          daily_streak?: number
          last_daily_claim_at?: string | null
          lifetime_earned?: number
          lifetime_spent?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      coupons: {
        Row: {
          code: string
          created_at: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          used_count: number
        }
        Insert: {
          code: string
          created_at?: string
          discount_type?: string
          discount_value: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          used_count?: number
        }
        Update: {
          code?: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          used_count?: number
        }
        Relationships: []
      }
      daily_rewards_claims: {
        Row: {
          claimed_at: string
          coins_awarded: number
          day_index: number
          id: string
          is_surprise_box: boolean
          user_id: string
        }
        Insert: {
          claimed_at?: string
          coins_awarded?: number
          day_index: number
          id?: string
          is_surprise_box?: boolean
          user_id: string
        }
        Update: {
          claimed_at?: string
          coins_awarded?: number
          day_index?: number
          id?: string
          is_surprise_box?: boolean
          user_id?: string
        }
        Relationships: []
      }
      downloads: {
        Row: {
          created_at: string
          id: string
          ip_address: string | null
          order_id: string
          product_file_id: string | null
          product_id: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          ip_address?: string | null
          order_id: string
          product_file_id?: string | null
          product_id: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string | null
          order_id?: string
          product_file_id?: string | null
          product_id?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "downloads_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "downloads_product_file_id_fkey"
            columns: ["product_file_id"]
            isOneToOne: false
            referencedRelation: "product_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "downloads_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body_en: string | null
          body_my: string | null
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          title_en: string | null
          title_my: string | null
          type: string
          user_id: string | null
        }
        Insert: {
          body_en?: string | null
          body_my?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          title_en?: string | null
          title_my?: string | null
          type: string
          user_id?: string | null
        }
        Update: {
          body_en?: string | null
          body_my?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          title_en?: string | null
          title_my?: string | null
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount: number
          approved_at: string | null
          approved_by: string | null
          coupon_code: string | null
          created_at: string
          currency: string
          discount_amount: number | null
          id: string
          order_number: string
          product_id: string
          product_snapshot: Json | null
          rejection_reason: string | null
          status: Database["public"]["Enums"]["order_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          approved_at?: string | null
          approved_by?: string | null
          coupon_code?: string | null
          created_at?: string
          currency?: string
          discount_amount?: number | null
          id?: string
          order_number?: string
          product_id: string
          product_snapshot?: Json | null
          rejection_reason?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          coupon_code?: string | null
          created_at?: string
          currency?: string
          discount_amount?: number | null
          id?: string
          order_number?: string
          product_id?: string
          product_snapshot?: Json | null
          rejection_reason?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          ai_confidence: number | null
          ai_decision: string | null
          ai_extracted: Json | null
          amount: number
          created_at: string
          fraud_flags: Json | null
          id: string
          method: Database["public"]["Enums"]["payment_method"]
          order_id: string
          paid_at: string | null
          screenshot_hash: string | null
          screenshot_url: string | null
          sender_name: string | null
          sender_phone: string | null
          transaction_id: string | null
          user_id: string
        }
        Insert: {
          ai_confidence?: number | null
          ai_decision?: string | null
          ai_extracted?: Json | null
          amount: number
          created_at?: string
          fraud_flags?: Json | null
          id?: string
          method: Database["public"]["Enums"]["payment_method"]
          order_id: string
          paid_at?: string | null
          screenshot_hash?: string | null
          screenshot_url?: string | null
          sender_name?: string | null
          sender_phone?: string | null
          transaction_id?: string | null
          user_id: string
        }
        Update: {
          ai_confidence?: number | null
          ai_decision?: string | null
          ai_extracted?: Json | null
          amount?: number
          created_at?: string
          fraud_flags?: Json | null
          id?: string
          method?: Database["public"]["Enums"]["payment_method"]
          order_id?: string
          paid_at?: string | null
          screenshot_hash?: string | null
          screenshot_url?: string | null
          sender_name?: string | null
          sender_phone?: string | null
          transaction_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      product_files: {
        Row: {
          created_at: string
          file_name: string
          file_size_bytes: number | null
          id: string
          mime_type: string | null
          product_id: string
          storage_path: string
        }
        Insert: {
          created_at?: string
          file_name: string
          file_size_bytes?: number | null
          id?: string
          mime_type?: string | null
          product_id: string
          storage_path: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size_bytes?: number | null
          id?: string
          mime_type?: string | null
          product_id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_files_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_likes: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_likes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          changelog: string | null
          created_at: string
          created_by: string | null
          currency: string
          description_en: string | null
          description_my: string | null
          discount_price: number | null
          download_limit: number | null
          faqs: Json | null
          file_size_mb: number | null
          gallery: Json | null
          id: string
          is_featured: boolean
          is_trending: boolean
          like_count: number
          name_en: string
          name_my: string
          price: number
          product_type: string | null
          public_id: string | null
          rating_avg: number
          rating_count: number
          sales_count: number
          short_description_en: string | null
          short_description_my: string | null
          slug: string
          status: Database["public"]["Enums"]["product_status"]
          stock_status: string
          tags: string[] | null
          thumbnail_url: string | null
          updated_at: string
          version: string | null
          views_count: number
        }
        Insert: {
          category_id?: string | null
          changelog?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description_en?: string | null
          description_my?: string | null
          discount_price?: number | null
          download_limit?: number | null
          faqs?: Json | null
          file_size_mb?: number | null
          gallery?: Json | null
          id?: string
          is_featured?: boolean
          is_trending?: boolean
          like_count?: number
          name_en: string
          name_my: string
          price?: number
          product_type?: string | null
          public_id?: string | null
          rating_avg?: number
          rating_count?: number
          sales_count?: number
          short_description_en?: string | null
          short_description_my?: string | null
          slug: string
          status?: Database["public"]["Enums"]["product_status"]
          stock_status?: string
          tags?: string[] | null
          thumbnail_url?: string | null
          updated_at?: string
          version?: string | null
          views_count?: number
        }
        Update: {
          category_id?: string | null
          changelog?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description_en?: string | null
          description_my?: string | null
          discount_price?: number | null
          download_limit?: number | null
          faqs?: Json | null
          file_size_mb?: number | null
          gallery?: Json | null
          id?: string
          is_featured?: boolean
          is_trending?: boolean
          like_count?: number
          name_en?: string
          name_my?: string
          price?: number
          product_type?: string | null
          public_id?: string | null
          rating_avg?: number
          rating_count?: number
          sales_count?: number
          short_description_en?: string | null
          short_description_my?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["product_status"]
          stock_status?: string
          tags?: string[] | null
          thumbnail_url?: string | null
          updated_at?: string
          version?: string | null
          views_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          country: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          is_activated: boolean
          is_vip: boolean
          language: string
          last_active_at: string | null
          last_login_at: string | null
          loyalty_points: number
          phone: string | null
          phone_verified: boolean
          profile_completion_percent: number
          referral_code: string | null
          referred_by: string | null
          telegram_first_name: string | null
          telegram_id: number | null
          telegram_linked_at: string | null
          telegram_photo_url: string | null
          telegram_username: string | null
          theme: string
          updated_at: string
          username: string | null
          zantro_id: string | null
        }
        Insert: {
          avatar_url?: string | null
          country?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id: string
          is_activated?: boolean
          is_vip?: boolean
          language?: string
          last_active_at?: string | null
          last_login_at?: string | null
          loyalty_points?: number
          phone?: string | null
          phone_verified?: boolean
          profile_completion_percent?: number
          referral_code?: string | null
          referred_by?: string | null
          telegram_first_name?: string | null
          telegram_id?: number | null
          telegram_linked_at?: string | null
          telegram_photo_url?: string | null
          telegram_username?: string | null
          theme?: string
          updated_at?: string
          username?: string | null
          zantro_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          country?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          is_activated?: boolean
          is_vip?: boolean
          language?: string
          last_active_at?: string | null
          last_login_at?: string | null
          loyalty_points?: number
          phone?: string | null
          phone_verified?: boolean
          profile_completion_percent?: number
          referral_code?: string | null
          referred_by?: string | null
          telegram_first_name?: string | null
          telegram_id?: number | null
          telegram_linked_at?: string | null
          telegram_photo_url?: string | null
          telegram_username?: string | null
          theme?: string
          updated_at?: string
          username?: string | null
          zantro_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          activated_at: string | null
          base_coins_awarded: number
          created_at: string
          id: string
          referred_id: string
          referrer_id: string
          status: string
          tier_bonus_awarded: number
        }
        Insert: {
          activated_at?: string | null
          base_coins_awarded?: number
          created_at?: string
          id?: string
          referred_id: string
          referrer_id: string
          status?: string
          tier_bonus_awarded?: number
        }
        Update: {
          activated_at?: string | null
          base_coins_awarded?: number
          created_at?: string
          id?: string
          referred_id?: string
          referrer_id?: string
          status?: string
          tier_bonus_awarded?: number
        }
        Relationships: []
      }
      reviews: {
        Row: {
          body: string | null
          created_at: string
          id: string
          is_hidden: boolean
          is_verified_purchase: boolean
          order_id: string | null
          product_id: string
          rating: number
          title: string | null
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          is_hidden?: boolean
          is_verified_purchase?: boolean
          order_id?: string | null
          product_id: string
          rating: number
          title?: string | null
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          is_hidden?: boolean
          is_verified_purchase?: boolean
          order_id?: string | null
          product_id?: string
          rating?: number
          title?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      surprise_boxes: {
        Row: {
          coins_amount: number | null
          coupon_id: string | null
          id: string
          meta: Json | null
          opened_at: string
          product_id: string | null
          reward_kind: string
          user_id: string
        }
        Insert: {
          coins_amount?: number | null
          coupon_id?: string | null
          id?: string
          meta?: Json | null
          opened_at?: string
          product_id?: string | null
          reward_kind: string
          user_id: string
        }
        Update: {
          coins_amount?: number | null
          coupon_id?: string | null
          id?: string
          meta?: Json | null
          opened_at?: string
          product_id?: string | null
          reward_kind?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "surprise_boxes_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "surprise_boxes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_links: {
        Row: {
          created_at: string
          link_code: string | null
          link_code_expires_at: string | null
          telegram_first_name: string | null
          telegram_id: number | null
          telegram_photo_url: string | null
          telegram_username: string | null
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        Insert: {
          created_at?: string
          link_code?: string | null
          link_code_expires_at?: string | null
          telegram_first_name?: string | null
          telegram_id?: number | null
          telegram_photo_url?: string | null
          telegram_username?: string | null
          updated_at?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          link_code?: string | null
          link_code_expires_at?: string | null
          telegram_first_name?: string | null
          telegram_id?: number | null
          telegram_photo_url?: string | null
          telegram_username?: string | null
          updated_at?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      referral_leaderboard: {
        Row: {
          avatar_url: string | null
          coins_earned: number | null
          display_name: string | null
          referral_count: number | null
          user_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      claim_daily_reward: { Args: never; Returns: Json }
      credit_coins: {
        Args: {
          _amount: number
          _description?: string
          _kind: string
          _reference?: string
          _user_id: string
        }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      app_role: "super_admin" | "admin" | "moderator" | "user"
      order_status:
        | "pending"
        | "awaiting_payment"
        | "verifying"
        | "approved"
        | "rejected"
        | "cancelled"
        | "refunded"
      payment_method:
        | "kbz_pay"
        | "wave_pay"
        | "aplus_wallet"
        | "uab_pay"
        | "manual"
      product_status: "draft" | "published" | "archived"
      verification_mode: "ai_auto" | "ai_review_human" | "hybrid"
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
      app_role: ["super_admin", "admin", "moderator", "user"],
      order_status: [
        "pending",
        "awaiting_payment",
        "verifying",
        "approved",
        "rejected",
        "cancelled",
        "refunded",
      ],
      payment_method: [
        "kbz_pay",
        "wave_pay",
        "aplus_wallet",
        "uab_pay",
        "manual",
      ],
      product_status: ["draft", "published", "archived"],
      verification_mode: ["ai_auto", "ai_review_human", "hybrid"],
    },
  },
} as const
