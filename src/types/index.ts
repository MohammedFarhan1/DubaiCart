import type { Database } from './database'

// Row types
export type Profile        = Database['public']['Tables']['profiles']['Row']
export type Address        = Database['public']['Tables']['addresses']['Row']
export type Category       = Database['public']['Tables']['categories']['Row']
export type Seller         = Database['public']['Tables']['sellers']['Row']
export type Product        = Database['public']['Tables']['products']['Row']
export type ProductImage   = Database['public']['Tables']['product_images']['Row']
export type ProductVariant = Database['public']['Tables']['product_variants']['Row']
export type CartItem       = Database['public']['Tables']['cart_items']['Row']
export type WishlistItem   = Database['public']['Tables']['wishlist_items']['Row']
export type Coupon         = Database['public']['Tables']['coupons']['Row']
export type Order          = Database['public']['Tables']['orders']['Row']
export type OrderItem      = Database['public']['Tables']['order_items']['Row']
export type OrderTracking  = Database['public']['Tables']['order_tracking']['Row']
export type Review         = Database['public']['Tables']['reviews']['Row']
export type Notification   = Database['public']['Tables']['notifications']['Row']
export type Banner         = Database['public']['Tables']['banners']['Row']

// View types
export type ProductActive    = Database['public']['Views']['v_products_active']['Row']
export type OrderSummary     = Database['public']['Views']['v_order_summary']['Row']
export type SellerDashboard  = Database['public']['Views']['v_seller_dashboard']['Row']

// Insert types
export type InsertAddress      = Database['public']['Tables']['addresses']['Insert']
export type InsertProduct      = Database['public']['Tables']['products']['Insert']
export type InsertProductImage = Database['public']['Tables']['product_images']['Insert']
export type InsertOrder        = Database['public']['Tables']['orders']['Insert']
export type InsertOrderItem    = Database['public']['Tables']['order_items']['Insert']
export type InsertReview       = Database['public']['Tables']['reviews']['Insert']

// Extended types with relations
export interface ProductWithDetails extends Product {
  images:   ProductImage[]
  variants: ProductVariant[]
  seller:   Pick<Seller, 'id' | 'business_name' | 'slug' | 'logo_url' | 'rating'>
  category: Pick<Category, 'id' | 'name' | 'slug'>
}

export interface CartItemWithProduct extends CartItem {
  product: Pick<Product, 'id' | 'name' | 'slug' | 'price' | 'compare_at_price' | 'stock_quantity' | 'currency'>
  variant?: Pick<ProductVariant, 'id' | 'name' | 'value' | 'price_modifier'>
  primary_image?: string
  seller_name?: string
}

export interface OrderWithItems extends Order {
  items: OrderItemWithProduct[]
}

export interface OrderItemWithProduct extends OrderItem {
  product?: Pick<Product, 'id' | 'name' | 'slug'>
}

export interface ReviewWithUser extends Review {
  user: Pick<Profile, 'id' | 'full_name' | 'avatar_url'>
}

// Enums
export type UserRole      = 'customer' | 'seller' | 'admin'
export type SellerStatus  = 'pending' | 'active' | 'suspended' | 'rejected'
export type ProductStatus = 'draft' | 'pending_review' | 'active' | 'inactive' | 'rejected'
export type OrderStatus   = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'refunded'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'

// Cart (client-side)
export interface LocalCartItem {
  id:           string
  product_id:   string
  variant_id:   string | null
  name:         string
  slug:         string
  image:        string | null
  price:        number
  variant_name: string | null
  quantity:     number
  stock:        number
  seller_name:  string
}

// Checkout
export interface CheckoutData {
  address_id:     string | null
  address:        InsertAddress | null
  payment_method: 'card' | 'cash_on_delivery' | 'bank_transfer' | 'apple_pay' | 'google_pay'
  coupon_code:    string | null
  notes:          string
}

// Filters
export interface ProductFilters {
  category?: string
  seller?:   string
  minPrice?: number
  maxPrice?: number
  rating?:   number
  sort?:     'price_asc' | 'price_desc' | 'rating' | 'newest' | 'popular'
  search?:   string
  page?:     number
  limit?:    number
}

// API Response
export interface PaginatedResponse<T> {
  data:  T[]
  total: number
  page:  number
  limit: number
}
