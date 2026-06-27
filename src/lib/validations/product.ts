import { z } from 'zod'

export const productSchema = z.object({
  name:              z.string().min(3, 'Product name is required'),
  name_ar:           z.string().optional(),
  description:       z.string().min(10, 'Description must be at least 10 characters'),
  short_description: z.string().max(200).optional(),
  category_id:       z.string().uuid('Select a category'),
  price:             z.coerce.number().positive('Price must be positive'),
  compare_at_price:  z.coerce.number().optional().nullable(),
  cost_price:        z.coerce.number().optional().nullable(),
  sku:               z.string().optional(),
  barcode:           z.string().optional(),
  stock_quantity:    z.coerce.number().int().min(0, 'Stock cannot be negative'),
  low_stock_threshold: z.coerce.number().int().min(0).default(10),
  track_inventory:   z.boolean().default(true),
  allow_backorder:   z.boolean().default(false),
  brand:             z.string().optional(),
  condition:         z.enum(['new', 'used', 'refurbished']).default('new'),
  tags:              z.array(z.string()).optional(),
  weight:            z.coerce.number().optional().nullable(),
  weight_unit:       z.string().default('kg'),
  requires_shipping: z.boolean().default(true),
  is_digital:        z.boolean().default(false),
  status:            z.enum(['draft', 'pending_review', 'active']).default('draft'),
  meta_title:        z.string().optional(),
  meta_description:  z.string().optional(),
})

export const reviewSchema = z.object({
  rating:  z.number().int().min(1).max(5),
  title:   z.string().max(100).optional(),
  comment: z.string().max(2000).optional(),
})

export const sellerRegistrationSchema = z.object({
  business_name:  z.string().min(2, 'Business name is required'),
  email:          z.string().email('Enter a valid email'),
  phone:          z.string().min(9, 'Enter a valid phone number'),
  emirate:        z.string().min(1, 'Select an emirate'),
  address:        z.string().min(5, 'Enter your business address'),
  trade_license:  z.string().optional(),
  vat_number:     z.string().optional(),
  description:    z.string().min(20, 'Describe your business (min 20 chars)').optional(),
})

export type ProductFormData          = z.infer<typeof productSchema>
export type ReviewFormData           = z.infer<typeof reviewSchema>
export type SellerRegistrationData   = z.infer<typeof sellerRegistrationSchema>
