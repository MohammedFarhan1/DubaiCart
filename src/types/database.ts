export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          phone: string | null
          role: 'customer' | 'seller' | 'admin'
          is_verified: boolean
          is_active: boolean
          date_of_birth: string | null
          gender: string | null
          preferred_language: string
          preferred_currency: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      addresses: {
        Row: {
          id: string
          user_id: string
          type: 'home' | 'office' | 'other'
          full_name: string
          phone: string
          address_line1: string
          address_line2: string | null
          city: string
          emirate: string
          country: string
          postal_code: string | null
          is_default: boolean
          latitude: number | null
          longitude: number | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['addresses']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['addresses']['Insert']>
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          image_url: string | null
          icon: string | null
          parent_id: string | null
          sort_order: number
          is_active: boolean
          meta_title: string | null
          meta_description: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['categories']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['categories']['Insert']>
      }
      sellers: {
        Row: {
          id: string
          user_id: string
          business_name: string
          business_name_ar: string | null
          slug: string
          description: string | null
          description_ar: string | null
          logo_url: string | null
          cover_url: string | null
          email: string
          phone: string
          whatsapp: string | null
          website: string | null
          trade_license: string | null
          trade_license_expiry: string | null
          vat_number: string | null
          bank_account_name: string | null
          bank_account_number: string | null
          bank_name: string | null
          bank_iban: string | null
          emirate: string
          address: string | null
          status: 'pending' | 'active' | 'suspended' | 'rejected'
          rejection_reason: string | null
          rating: number
          total_reviews: number
          total_sales: number
          total_products: number
          commission_rate: number
          is_featured: boolean
          approved_at: string | null
          approved_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['sellers']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['sellers']['Insert']>
      }
      products: {
        Row: {
          id: string
          seller_id: string
          category_id: string
          name: string
          name_ar: string | null
          slug: string
          description: string | null
          description_ar: string | null
          short_description: string | null
          sku: string | null
          barcode: string | null
          price: number
          compare_at_price: number | null
          cost_price: number | null
          currency: string
          stock_quantity: number
          low_stock_threshold: number
          track_inventory: boolean
          allow_backorder: boolean
          weight: number | null
          weight_unit: string
          length: number | null
          width: number | null
          height: number | null
          dimension_unit: string
          brand: string | null
          condition: 'new' | 'used' | 'refurbished'
          tags: string[] | null
          status: 'draft' | 'pending_review' | 'active' | 'inactive' | 'rejected'
          rejection_reason: string | null
          is_featured: boolean
          is_digital: boolean
          requires_shipping: boolean
          tax_rate: number
          rating: number
          total_reviews: number
          total_sales: number
          view_count: number
          wishlist_count: number
          meta_title: string | null
          meta_description: string | null
          approved_at: string | null
          approved_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['products']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['products']['Insert']>
      }
      product_images: {
        Row: {
          id: string
          product_id: string
          url: string
          alt_text: string | null
          sort_order: number
          is_primary: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['product_images']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['product_images']['Insert']>
      }
      product_variants: {
        Row: {
          id: string
          product_id: string
          name: string
          type: 'size' | 'color' | 'material' | 'storage' | 'other'
          value: string
          price_modifier: number
          stock_quantity: number
          sku: string | null
          image_url: string | null
          is_active: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['product_variants']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['product_variants']['Insert']>
      }
      cart_items: {
        Row: {
          id: string
          user_id: string
          product_id: string
          variant_id: string | null
          quantity: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['cart_items']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['cart_items']['Insert']>
      }
      wishlist_items: {
        Row: {
          id: string
          user_id: string
          product_id: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['wishlist_items']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['wishlist_items']['Insert']>
      }
      coupons: {
        Row: {
          id: string
          seller_id: string | null
          code: string
          description: string | null
          discount_type: 'percentage' | 'fixed'
          discount_value: number
          minimum_order_amount: number
          maximum_discount_amount: number | null
          usage_limit: number | null
          usage_count: number
          per_user_limit: number
          is_active: boolean
          starts_at: string
          expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['coupons']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['coupons']['Insert']>
      }
      orders: {
        Row: {
          id: string
          order_number: string
          user_id: string
          status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'refunded'
          payment_status: 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'
          payment_method: 'card' | 'cash_on_delivery' | 'bank_transfer' | 'apple_pay' | 'google_pay' | null
          payment_reference: string | null
          subtotal: number
          tax_amount: number
          shipping_amount: number
          discount_amount: number
          total_amount: number
          currency: string
          coupon_id: string | null
          coupon_code: string | null
          shipping_full_name: string
          shipping_phone: string
          shipping_address_line1: string
          shipping_address_line2: string | null
          shipping_city: string
          shipping_emirate: string
          shipping_country: string
          shipping_postal_code: string | null
          billing_full_name: string | null
          billing_address_line1: string | null
          billing_city: string | null
          billing_emirate: string | null
          billing_country: string | null
          notes: string | null
          estimated_delivery: string | null
          delivered_at: string | null
          cancelled_at: string | null
          cancellation_reason: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['orders']['Row'], 'id' | 'order_number' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['orders']['Insert']>
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          seller_id: string
          variant_id: string | null
          product_name: string
          product_image: string | null
          variant_name: string | null
          sku: string | null
          quantity: number
          unit_price: number
          tax_rate: number
          tax_amount: number
          discount_amount: number
          total_price: number
          status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'refunded'
          tracking_number: string | null
          tracking_url: string | null
          courier: string | null
          commission_rate: number | null
          commission_amount: number | null
          seller_payout: number | null
          is_paid_to_seller: boolean
          paid_to_seller_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['order_items']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['order_items']['Insert']>
      }
      order_tracking: {
        Row: {
          id: string
          order_id: string
          order_item_id: string | null
          status: string
          title: string
          description: string | null
          location: string | null
          updated_by: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['order_tracking']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['order_tracking']['Insert']>
      }
      reviews: {
        Row: {
          id: string
          product_id: string
          user_id: string
          order_item_id: string | null
          rating: number
          title: string | null
          comment: string | null
          is_verified_purchase: boolean
          is_approved: boolean
          helpful_count: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['reviews']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['reviews']['Insert']>
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          title: string
          message: string
          data: Json | null
          action_url: string | null
          is_read: boolean
          read_at: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['notifications']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['notifications']['Insert']>
      }
      seller_analytics: {
        Row: {
          id: string
          seller_id: string
          date: string
          total_orders: number
          total_revenue: number
          total_items_sold: number
          total_views: number
          total_new_customers: number
          conversion_rate: number
          average_order_value: number
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['seller_analytics']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['seller_analytics']['Insert']>
      }
      seller_payouts: {
        Row: {
          id: string
          seller_id: string
          amount: number
          currency: string
          status: 'pending' | 'processing' | 'completed' | 'failed'
          reference: string | null
          notes: string | null
          period_start: string | null
          period_end: string | null
          processed_by: string | null
          processed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['seller_payouts']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['seller_payouts']['Insert']>
      }
      banners: {
        Row: {
          id: string
          title: string
          subtitle: string | null
          image_url: string
          link_url: string | null
          button_text: string | null
          position: 'home_hero' | 'home_middle' | 'category' | 'sidebar'
          sort_order: number
          is_active: boolean
          starts_at: string | null
          expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['banners']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['banners']['Insert']>
      }
      system_settings: {
        Row: {
          id: string
          key: string
          value: Json
          description: string | null
          updated_by: string | null
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['system_settings']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['system_settings']['Insert']>
      }
    }
    Views: {
      v_products_active: {
        Row: {
          id: string
          name: string
          slug: string
          price: number
          compare_at_price: number | null
          rating: number
          total_reviews: number
          total_sales: number
          stock_quantity: number
          is_featured: boolean
          seller_name: string
          seller_slug: string
          seller_logo: string | null
          category_name: string
          category_slug: string
          primary_image: string | null
          brand: string | null
          condition: string
          tags: string[] | null
          created_at: string
        }
      }
      v_order_summary: {
        Row: {
          id: string
          order_number: string
          status: string
          payment_status: string
          total_amount: number
          currency: string
          created_at: string
          estimated_delivery: string | null
          item_count: number
          user_id: string
        }
      }
      v_seller_dashboard: {
        Row: {
          seller_id: string
          business_name: string
          status: string
          rating: number
          total_products: number
          total_reviews: number
          total_sales: number
          total_orders: number
          total_revenue: number
          avg_order_value: number
        }
      }
    }
    Functions: {
      is_admin: { Returns: boolean }
      is_seller: { Returns: boolean }
      get_seller_id: { Returns: string | null }
    }
    Enums: {
      user_role: 'customer' | 'seller' | 'admin'
      seller_status: 'pending' | 'active' | 'suspended' | 'rejected'
      product_status: 'draft' | 'pending_review' | 'active' | 'inactive' | 'rejected'
      order_status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'refunded'
      payment_status: 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'
    }
  }
}
