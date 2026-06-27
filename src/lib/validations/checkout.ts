import { z } from 'zod'

export const addressSchema = z.object({
  full_name:     z.string().min(2, 'Full name is required'),
  phone:         z.string().min(9, 'Enter a valid phone number'),
  address_line1: z.string().min(5, 'Address is required'),
  address_line2: z.string().optional(),
  city:          z.string().min(2, 'City is required'),
  emirate:       z.string().min(1, 'Select an emirate'),
  country:       z.string().default('UAE'),
  postal_code:   z.string().optional(),
  is_default:    z.boolean().default(false),
  type:          z.enum(['home', 'office', 'other']).default('home'),
})

export const checkoutSchema = z.object({
  address_id:     z.string().uuid().optional().nullable(),
  address:        addressSchema.optional(),
  payment_method: z.enum([
    'card',
    'cash_on_delivery',
    'bank_transfer',
    'apple_pay',
    'google_pay',
  ]),
  coupon_code:    z.string().optional(),
  notes:          z.string().max(500).optional(),
  save_address:   z.boolean().default(false),
})

export type AddressFormData  = z.infer<typeof addressSchema>
export type CheckoutFormData = z.infer<typeof checkoutSchema>
